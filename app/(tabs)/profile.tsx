import React from "react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import useTask from "@/context/context";
import { Colors } from "@/constants/colors";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { Ionicons } from "@/components/ui/themed-icon";
import { Ionicons as MainIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, Image, useColorScheme } from "react-native";
import Animated, { FadeInDown, FadeInRight, useAnimatedStyle, withRepeat, withSequence, withTiming } from "react-native-reanimated";

const MILESTONE_MAP: Record<string, { icon: keyof typeof MainIcons.glyphMap; description: string }> = {
    "First Spark": { icon: "flash", description: "The habit has taken root." },
    Dedicated: { icon: "medal-sharp", description: "One month of pure discipline." },
    Persistent: { icon: "shield-half", description: "Forged in the heat of routine." },
    "Iron Will": { icon: "barbell", description: "Nothing can break your cycle." },
    Immortal: { icon: "infinite", description: "A legendary year of growth." },
};

export default function ProfileScreen() {
    const { profileStats } = useTask();

    const {
        avatar = "",
        name = "",
        age = 0,
        currentStreak = 0,
        longestStreak = 0,
        perfectDays = 0,
        joinedAt = new Date(),
        totalCount = 0,
        count = { Gold: 0, Silver: 0, Bronze: 0 },
        dominantTask = "",
        completionRate = 0,
        milestones = [],
        nextAchievement = "",
    } = profileStats || {};

    const joinedDate = joinedAt ? format(new Date(joinedAt), "MMM yyyy") : "---";
    const color = Colors[useColorScheme() ?? "light"];

    return (
        <SafeAreaView className="flex-1">
            <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
                <Animated.View entering={FadeInDown.duration(600)} className="bg-muted relative mt-6 overflow-hidden rounded-[32px] border p-8">
                    <View className="items-center gap-5">
                        <View className="relative">
                            <View className="grid size-28 place-items-center overflow-hidden rounded-full bg-blue-500/50 p-1">
                                <View className="size-26 overflow-hidden rounded-full border-4">
                                    <Image source={avatar ? { uri: avatar } : require("@/assets/toji 3.jpg")} className="size-full rounded-full" />
                                </View>
                            </View>

                            <StreakBadge count={currentStreak ?? 0} />
                        </View>

                        <View className="w-full items-center">
                            <Text style={{ fontStyle: "italic", fontSize: 32 }} className="pb-4 font-bold uppercase tracking-tighter">
                                {name}
                            </Text>

                            <View className="w-full flex-row justify-between border-t pt-4" style={{ borderColor: color.border }}>
                                <Text style={{ fontSize: 14 }} className="uppercase tracking-widest text-slate-500">
                                    Age: {age}
                                </Text>
                                <Text style={{ fontSize: 14 }} className="uppercase tracking-widest text-slate-500">
                                    Joined {joinedDate}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View className="mt-6 flex-row gap-4">
                        <HeroStat bColor={color.border} label="Longest Streak" value={(longestStreak ?? 0).toString()} color="cornflowerblue" />
                        <HeroStat bColor={color.border} label="Perfect Days" value={(perfectDays ?? 0).toString()} color="lightgreen" />
                    </View>
                </Animated.View>

                <View className="flex-row items-center justify-between px-2 py-4">
                    <Text className="font-bold uppercase tracking-[0.2em] text-slate-300">Ascension Path</Text>
                    <Text style={{ fontSize: 14 }} className="font-bold uppercase text-slate-300">
                        Milestones
                    </Text>
                </View>

                <View className="gap-3">
                    {milestones.map(([days, label], index) => (
                        <MilestoneRow
                            color={color}
                            key={days}
                            index={index}
                            isUnlocked={(longestStreak ?? 0) >= Number(days)}
                            label={label}
                            days={Number(days)}
                            description={MILESTONE_MAP[label as keyof typeof MILESTONE_MAP].description}
                            icon={MILESTONE_MAP[label as keyof typeof MILESTONE_MAP].icon}
                        />
                    ))}
                </View>

                <View className="bg-muted mt-8 rounded-3xl border p-5">
                    <View className="mb-4 flex-row items-center justify-between">
                        <View className="flex-row items-baseline gap-2">
                            <Text className="font-bold text-slate-300">{totalCount}</Text>
                            <Text className="font-bold uppercase text-slate-300">Total Badges</Text>
                        </View>

                        <Ionicons name="trophy" size={20} color="#eab308" />
                    </View>

                    <View className="flex-row gap-3">
                        <BadgeMini emoji="🥇" count={count.Gold} color="bg-orange-500/10" />
                        <BadgeMini emoji="🥈" count={count.Silver} color="bg-slate-500/10" />
                        <BadgeMini emoji="🥉" count={count.Bronze} color="bg-yellow-500/10" />
                    </View>
                </View>

                <View className="bg-secondary/10 border-secondary/20 mb-10 rounded-3xl border p-5">
                    <Text className="mb-4 font-bold uppercase tracking-widest text-slate-300">Insights</Text>

                    <View className="rounded-3xl border bg-blue-500/10 p-5" style={{ borderColor: color.border }}>
                        <InsightRow color={color} label="Best Habit" value={dominantTask} />
                        <InsightRow color={color} label="Avg Completion" value={`${completionRate.toFixed(0)}%`} />
                        <InsightRow isLast color={color} label="Next Goal" value={typeof nextAchievement === "object" && nextAchievement ? nextAchievement.label : "---"} />

                        <View className="mt-4 flex-row items-center gap-2 rounded-xl bg-blue-500/20 p-3">
                            <Ionicons name="information-circle" size={16} color="#008cff" />
                            <Text className="opacity-50">Next Milestone in {typeof nextAchievement === "object" ? (nextAchievement?.daysRemaining ?? 0) : 0} Days</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function HeroStat({ label, value, color, bColor }: { label: string; value: string; color: string; bColor: string }) {
    return (
        <View className="flex-1 items-center rounded-2xl border bg-blue-500/10 p-4" style={{ borderColor: bColor }}>
            <Text style={{ fontSize: 12 }} className="mb-1 font-bold uppercase tracking-widest">
                {label}
            </Text>
            <Text style={{ fontSize: 24, fontWeight: "bold", color: color }}>{value}</Text>
        </View>
    );
}

function StreakBadge({ count }: { count: number }) {
    const scale = useAnimatedStyle(() => ({ transform: [{ scale: withRepeat(withSequence(withTiming(1.025), withTiming(1)), -1, true) }] }));

    return (
        <Animated.View style={scale} className="absolute -bottom-1 -right-2 flex-row items-center rounded-full border-2 bg-orange-500 px-3 py-1">
            <Ionicons name="flame" size={12} color="white" />
            <Text className="ml-1 font-black">{count}</Text>
        </Animated.View>
    );
}

interface Row {
    isUnlocked: boolean;
    label: string | number;
    days: string | number;
    description: string;
    icon: keyof typeof MainIcons.glyphMap;
    index: number;
    color: typeof Colors.light | typeof Colors.dark;
}

function MilestoneRow({ isUnlocked, label, days, description, icon, index, color }: Row) {
    return (
        <Animated.View entering={FadeInRight.delay(index * 100)} style={{ borderColor: color.border, opacity: isUnlocked ? 100 : 10 }} className={cn(isUnlocked ? "bg-blue-500/20" : "", "flex-row items-center overflow-hidden rounded-3xl border p-4")}>
            <View className="size-12 items-center justify-center rounded-2xl bg-blue-500/20">
                <Ionicons name={icon} size={24} color={isUnlocked ? "white" : "#64748b"} />
            </View>

            <View className="ml-4 flex-1 bg-transparent">
                <Text className={cn(isUnlocked ? "" : "text-gray-400", "font-bold")}>{label}</Text>
                <Text className={cn(isUnlocked ? "" : "text-gray-500")}>{description}</Text>
            </View>

            <Text className={cn(isUnlocked ? "text-white" : "text-gray-500")}>{days} Days</Text>

            {isUnlocked && (
                <View className="absolute -right-2 -top-2 rotate-12 bg-transparent transition-transform">
                    <Ionicons name="trophy" size={100} color="rgb(59 130 246 / 0.4)" />
                </View>
            )}
        </Animated.View>
    );
}

function BadgeMini({ emoji, count, color }: { emoji: string; count: number; color: string }) {
    return (
        <View className={cn("flex-1 items-center rounded-2xl border p-3", color)}>
            <Text type="subtitle" className="mb-1 italic">
                {count}
            </Text>

            <Text type="title">{emoji}</Text>
        </View>
    );
}

function InsightRow({ label, value, color, isLast }: { label: string; value: string; color: typeof Colors.light | typeof Colors.dark; isLast?: boolean }) {
    return (
        <View style={{ borderColor: color.border }} className={cn(isLast ? "border-none" : "border-b", "flex-row justify-between bg-transparent py-4")}>
            <Text className="text-slate-400/70">{label}</Text>
            <Text className="font-bold uppercase tracking-wider text-zinc-200">{value}</Text>
        </View>
    );
}
