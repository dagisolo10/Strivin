import React from "react";
import { cn } from "@/lib/utils";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import useTask from "@/context/context";
import TaskModal from "@/components/modal";
import { Colors } from "@/constants/colors";
import { useSQLiteContext } from "expo-sqlite";
import Svg, { Circle } from "react-native-svg";
import { markTaskAsCompleted } from "@/db/actions";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { Ionicons } from "@/components/ui/themed-icon";
import { syncTodaySnapshot } from "@/db/update-snapshot";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { drizzle, useLiveQuery } from "drizzle-orm/expo-sqlite";
import { Image, Pressable, ScrollView, ToastAndroid, useColorScheme } from "react-native";

export default function Home() {
    const todayStr = new Date().toISOString().split("T")[0];
    const dayDisplay = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

    const { dashboardStats, refreshDashboard, refreshProfile, tasks, refreshTask } = useTask();
    const { dailyCompletion = 0, currentStreak = 0, longestStreak = 0, nextAchievement = "First Spark", lifetimeConsistency = 0 } = dashboardStats;

    const db = useSQLiteContext();
    const drizzleDB = drizzle(db, { schema });
    const color = Colors[useColorScheme() ?? "light"];

    const { data: user } = useLiveQuery(drizzleDB.query.user.findFirst());

    const flashColor = lifetimeConsistency === 100 ? "#EAB308" : "white";

    const size = 90;
    const strokeWidth = 6;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (lifetimeConsistency / 100) * circumference;

    const { data: logs } = useLiveQuery(drizzleDB.query.taskLog.findMany({ where: (log, { eq }) => eq(log.date, todayStr) }));

    async function handleCompleted(id: number) {
        try {
            await markTaskAsCompleted(drizzleDB, id);
            await refreshDashboard();
            await refreshProfile();
            await refreshTask();
        } catch (e) {
            console.error("Error in completing task", e);
            ToastAndroid.show("Error completing task", ToastAndroid.SHORT);
        }
    }

    async function handleDelete(id: number) {
        try {
            await drizzleDB.delete(schema.task).where(eq(schema.task.id, id));
            await drizzleDB.delete(schema.taskLog).where(eq(schema.taskLog.taskId, id));

            await syncTodaySnapshot(drizzleDB);
            await refreshDashboard();
            await refreshTask();

            ToastAndroid.show("Protocol updated", ToastAndroid.SHORT);
        } catch (error) {
            console.error("Error in deleting task", error);
            ToastAndroid.show("Error delete task", ToastAndroid.SHORT);
        }
    }

    return (
        <SafeAreaView className="flex-1">
            <ScrollView className="flex-1 px-6 pb-36" showsVerticalScrollIndicator={false} key={tasks.length}>
                <View className="mb-8 mt-8 flex-row items-end justify-between">
                    <View>
                        <Text type="title" className="tracking-tighter">
                            Strivin.
                        </Text>
                        <Text type="defaultSemiBold" style={{ color: color.mutedForeground }}>
                            Good afternoon, {user?.name || "Striver"} 👋
                        </Text>
                    </View>

                    <View className="flex size-20 items-center justify-center overflow-hidden rounded-full border-4">
                        <Image source={user?.avatar ? { uri: user?.avatar } : require("@/assets/toji 3.jpg")} className="size-full rounded-full" />
                    </View>
                </View>

                <Animated.View entering={FadeInDown.delay(100)} className="mb-8 overflow-hidden rounded-3xl border p-6" style={{ borderColor: color.border }}>
                    <View className="flex-row items-center justify-between">
                        <View>
                            <Text className="font-bold text-slate-200">Daily Completion</Text>
                            <Text type="title" className="mt-1" style={{ color: color.primary }}>
                                {dailyCompletion.toFixed(1)}%
                            </Text>
                            <Text className="mt-4 font-bold" style={{ color: color.mutedForeground }}>
                                Streak <Text type="subtitle"> {currentStreak} </Text> days 🔥
                            </Text>
                        </View>

                        <View className="items-center justify-center">
                            <View className="h-24 w-24 items-center justify-center">
                                <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
                                    <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#1e293b" strokeWidth={strokeWidth} fill="transparent" />
                                    <Circle
                                        cx={size / 2}
                                        cy={size / 2}
                                        r={radius}
                                        stroke={lifetimeConsistency === 100 ? "#15d532" : color.primary}
                                        strokeWidth={strokeWidth}
                                        fill="transparent"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                        strokeLinecap="round"
                                    />
                                </Svg>

                                <View className="items-center justify-center">
                                    <Ionicons name="flash" size={28} color={flashColor} />
                                    <Text style={{ fontSize: 12, fontWeight: "bold", color: color.mutedForeground }}>{lifetimeConsistency.toFixed(0)}%</Text>
                                </View>
                            </View>
                            <Text style={{ fontSize: 14, color: color.mutedForeground }} className="mt-2 font-bold tracking-tighter">
                                Lifetime Consistency
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                <View className="mb-8 flex-row gap-4">
                    <View style={{ borderColor: color.border }} className="flex-1 gap-2 rounded-2xl border p-4">
                        <Text style={{ fontSize: 10 }} className="uppercase tracking-widest">
                            Longest Streak
                        </Text>
                        <View className="flex flex-1 flex-row items-center gap-2">
                            <Text style={{ color: color.primary, fontSize: 24, fontWeight: "700" }}>{longestStreak}</Text>
                            <Text className="font-bold text-slate-300">Days 👑</Text>
                        </View>
                    </View>

                    <View style={{ borderColor: color.border }} className="flex-1 gap-2 rounded-2xl border p-4">
                        <Text style={{ fontSize: 10 }} className="uppercase tracking-widest">
                            Next Milestone
                        </Text>
                        <Text style={{ color: color.primary, fontSize: 24, fontWeight: "700" }}>🏁 {nextAchievement}</Text>
                    </View>
                </View>

                <View className="mb-4 flex-row items-center justify-between">
                    <Text type="subtitle" className="text-slate-300">
                        Today&apos;s Protocol
                    </Text>
                    <Text className="font-bold" style={{ color: color.mutedForeground }}>
                        {dayDisplay}
                    </Text>
                </View>

                <View className="gap-3 pb-10">
                    {tasks.length > 0 ? (
                        tasks.map((task, index) => {
                            const logCount = logs.filter((log) => log.taskId === task.id).length;
                            const completed = task.frequency === logCount;

                            return (
                                <Animated.View
                                    key={index}
                                    entering={FadeInDown.delay(200 + index * 100)}
                                    className={cn(completed ? "bg-blue-500/10" : "", "relative flex-row items-center justify-between overflow-hidden rounded-3xl border border-blue-500/20 p-5")}
                                >
                                    <View className="flex-row items-center gap-4 bg-transparent">
                                        <Text className="font-bold">{index + 1}.</Text>

                                        <View className="bg-transparent">
                                            <Text type="subtitle" style={{ color: completed ? color.mutedForeground : color.foreground }} className={cn(completed ? "line-through" : "", "font-bold")}>
                                                {task.name}
                                            </Text>

                                            <Text style={{ fontSize: 14 }} className="text-slate-600">
                                                Session {logCount} of {task.frequency}
                                            </Text>
                                        </View>
                                    </View>
                                    <View className="flex-row items-center gap-8 bg-transparent">
                                        <Pressable onPress={() => handleDelete(task.id)} className="opacity-25">
                                            <Ionicons name="trash" color="red" />
                                        </Pressable>

                                        <Pressable onPress={() => handleCompleted(task.id)} className={cn(completed ? "bg-blue-500/20" : "bg-gray-800", "size-12 items-center justify-center rounded-2xl")}>
                                            <Ionicons name={completed ? "checkmark-circle" : "ellipse-outline"} size={28} color={completed ? "#3b82f6" : "#4b5563"} />
                                        </Pressable>
                                    </View>

                                    <View className="absolute bottom-0 left-0 right-0 h-1 bg-transparent">
                                        <Animated.View className="h-full bg-blue-500" style={{ width: `${(logCount / (task.frequency || 1)) * 100}%` }} />
                                    </View>
                                </Animated.View>
                            );
                        })
                    ) : (
                        <Animated.View entering={FadeInDown.delay(200)} className="items-center justify-center rounded-[32px] border border-dashed border-slate-800 bg-slate-900/20 py-16">
                            <View className="mb-6 size-20 items-center justify-center rounded-3xl bg-slate-800/50">
                                <Ionicons name="terminal-outline" size={40} color="#475569" />
                            </View>

                            <Text className="font-black uppercase tracking-widest text-slate-500" style={{ fontSize: 18 }}>
                                System Standby
                            </Text>

                            <Text className="mt-2 px-10 text-center leading-5 text-slate-600">No active objectives detected in current sector. Initialize a new protocol to begin tracking.</Text>
                        </Animated.View>
                    )}
                </View>
            </ScrollView>

            <View className="absolute bottom-6 right-6 bg-transparent">
                <TaskModal />
            </View>
        </SafeAreaView>
    );
}
