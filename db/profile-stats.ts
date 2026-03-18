import * as schema from "@/db/schema";
import { differenceInDays } from "date-fns";
import { TaskAchievementLabel } from "@/db/schema";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export async function getProfileStats(drizzleDB: ExpoSQLiteDatabase<typeof schema>) {
    const today = new Date().toISOString().split("T")[0];
    const user = await drizzleDB.query.user.findFirst();
    if (!user) return null;

    const snapshot = await drizzleDB.query.dailySnapshots.findFirst({ where: (snapshot, { eq }) => eq(snapshot.date, today) });
    const insights = await getInsights(drizzleDB, user);
    const badges = await getBadges(drizzleDB);

    return {
        avatar: user.avatar,
        name: user.name,
        age: user.age,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        perfectDays: user.perfectDays,
        joinedAt: user.createdAt,

        totalCount: badges.totalCount,
        count: badges.count,
        dominantTask: insights.dominantTask,

        completionRate: Math.min((snapshot?.completionRate || 0) * 100, 100),
        milestones: Object.entries(schema.UserMileMilestones),
        nextAchievement: insights.nextAchievement,
    };
}

async function getBadges(drizzleDB: ExpoSQLiteDatabase<typeof schema>) {
    const taskAchievements = await drizzleDB.query.taskAchievement.findMany();

    const count = taskAchievements.reduce(
        (acc, curr) => {
            if (curr.label) acc[curr.label] = (acc[curr.label] || 0) + 1;

            return acc;
        },
        { Gold: 0, Silver: 0, Bronze: 0 } as Record<TaskAchievementLabel, number>,
    );

    const totalCount = Object.entries(count).reduce((acc, [, days]) => acc + days, 0);

    return { totalCount, count };
}

async function getInsights(drizzleDB: ExpoSQLiteDatabase<typeof schema>, user: schema.User) {
    const allTasks = await drizzleDB.select().from(schema.task).orderBy(schema.task.streak);
    const maxStreak = allTasks.length > 0 ? (allTasks[allTasks.length - 1].streak ?? 0) : 0;

    const winners = allTasks.filter((task) => task.streak === maxStreak && maxStreak > 0);
    const dominantTask = winners[0] || null;
    const tieCount = winners.length > 1 ? winners.length - 1 : 0;
    const otherHabits = winners
        .slice(1)
        .map((task) => task.name)
        .join(", ");

    const daysSinceJoined = Math.max(1, differenceInDays(new Date(), user.createdAt ?? new Date()));
    const completionRate = Math.min(Math.round((user.perfectDays || 0) / daysSinceJoined) * 100, 100);

    const nextMilestoneEntry = Object.entries(schema.UserMileMilestones).find(([days]) => (user.longestStreak || 0) < Number(days));

    const nextAchievement = nextMilestoneEntry ? { label: nextMilestoneEntry[1], daysRemaining: Math.max(0, Number(nextMilestoneEntry[0]) - (user.currentStreak || 0)) } : null;

    return { dominantTask: dominantTask?.name, otherHabits, tieCount, completionRate, nextAchievement };
}
