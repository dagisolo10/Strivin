import React from "react";
import * as schema from "@/db/schema";
import useTask from "@/context/context";
import { Colors } from "@/constants/colors";
import { Text } from "@/components/ui/themed-text";
import { Ionicons } from "@/components/ui/themed-icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, View, useColorScheme } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";

const BADGES = [
    { threshold: schema.TaskMilestones.Bronze, label: "Bronze", icon: "medal", color: "#CD7F32" },
    { threshold: schema.TaskMilestones.Silver, label: "Silver", icon: "medal", color: "#C0C0C0" },
    { threshold: schema.TaskMilestones.Gold, label: "Gold", icon: "medal", color: "#FFD700" },
];

export default function Milestones() {
    const color = Colors[useColorScheme() ?? "light"];

    const { tasks } = useTask();

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: color.background }}>
            <ScrollView className="flex-1 px-6" key={tasks.length}>
                <View className="my-8">
                    <Text type="title" className="tracking-tighter">
                        Protocol Medals
                    </Text>
                    <Text style={{ color: color.mutedForeground }}>Milestones for individual task streaks.</Text>
                </View>

                <View className="gap-8 pb-10">
                    {tasks.length > 0 ? (
                        tasks.map((task, taskIndex) => {
                            const currentStreak = task.streak || 0;
                            const level = BADGES.filter((badge) => currentStreak >= badge.threshold).length;

                            return (
                                <View key={task.id} className="mb-2">
                                    <View className="mb-4 flex-row items-center justify-between">
                                        <View>
                                            <Text type="subtitle" className="font-bold">
                                                {task.name}
                                            </Text>
                                            <Text style={{ color: color.mutedForeground }}>{currentStreak} day streak</Text>
                                        </View>

                                        <View className="rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-1">
                                            <Text style={{ color: color.primary, fontWeight: "bold" }}>Rank {level}</Text>
                                        </View>
                                    </View>

                                    <View className="flex flex-row items-center justify-between gap-2">
                                        {BADGES.map((badge, bIndex) => {
                                            const isUnlocked = currentStreak >= badge.threshold;

                                            return (
                                                <Animated.View
                                                    entering={FadeInRight.delay(taskIndex * 100 + bIndex * 50)}
                                                    key={badge.label}
                                                    className={`flex-1 items-center justify-center rounded-3xl border p-4 ${isUnlocked ? "opacity-100" : "opacity-20"}`}
                                                    style={{
                                                        backgroundColor: isUnlocked ? `${badge.color}15` : "transparent",
                                                        borderColor: isUnlocked ? badge.color : color.border,
                                                    }}
                                                >
                                                    <Ionicons name={badge.icon as any} size={28} color={isUnlocked ? badge.color : color.mutedForeground} />
                                                    <Text
                                                        style={{
                                                            fontSize: 11,
                                                            marginTop: 6,
                                                            fontWeight: "bold",
                                                            color: isUnlocked ? badge.color : color.mutedForeground,
                                                        }}
                                                    >
                                                        {badge.label}
                                                    </Text>
                                                    <Text style={{ fontSize: 10, color: color.mutedForeground }}>{badge.threshold}d</Text>
                                                </Animated.View>
                                            );
                                        })}
                                    </View>

                                    {renderProgressBar(currentStreak, color)}
                                </View>
                            );
                        })
                    ) : (
                        <Animated.View entering={FadeInDown} className="mt-20 flex-1 items-center justify-center px-10">
                            <View className="relative mb-8">
                                <View className="size-24 items-center justify-center rounded-[32px] border border-slate-800 bg-slate-900">
                                    <Ionicons name="shield-outline" size={48} color="#1e293b" />
                                </View>
                                <View className="absolute -right-2 -top-2 size-8 items-center justify-center rounded-full border border-blue-500/40 bg-blue-700">
                                    <Ionicons name="lock-closed" size={16} color="#9ec1fa" />
                                </View>
                            </View>

                            <Text className="text-center text-lg font-black uppercase tracking-[0.2em] text-slate-400">Rewards Locked</Text>

                            <Text className="mt-4 text-center leading-6 text-slate-500">Medals are awarded to active protocols. Deploy your first task to begin unlocking system achievements.</Text>

                            <View className="mt-8 h-[1px] w-20 bg-slate-800" />
                        </Animated.View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function renderProgressBar(streak: number, color: any) {
    const nextBadge = BADGES.find((badge) => badge.threshold > streak);

    if (!nextBadge) {
        return (
            <View className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <View className="h-full bg-yellow-500" style={{ width: "100%" }} />
            </View>
        );
    }

    const prevThreshold = [...BADGES].reverse().find((badge) => badge.threshold <= streak)?.threshold || 0;

    const range = nextBadge.threshold - prevThreshold;
    const progressInRange = streak - prevThreshold;
    const percent = Math.min(progressInRange / range, 1);

    return (
        <View className="mt-5">
            <View className="mb-1 flex-row justify-between">
                <Text style={{ fontSize: 10, color: color.mutedForeground }}>Progress to {nextBadge.label}</Text>
                <Text style={{ fontSize: 10, color: color.mutedForeground }}>{Math.round(percent * 100)}%</Text>
            </View>
            <View className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <View className="h-full bg-blue-500" style={{ width: `${percent * 100}%` }} />
            </View>
        </View>
    );
}
