import { eq, sql } from "drizzle-orm";
import * as schema from "@/db/schema";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export async function getDashboardStats(drizzleDB: ExpoSQLiteDatabase<typeof schema>) {
    const date = new Date();
    const today = date.toISOString().split("T")[0];
    const user = await drizzleDB.query.user.findFirst();
    const fallback = { dailyCompletion: 0, currentStreak: 0, longestStreak: 0, nextAchievement: "First Spark" as unknown as schema.UserMilestoneLabel, lifetimeConsistency: 0 };
    if (!user) return fallback;

    const currentStreak = user.currentStreak || 0;
    const longestStreak = user.longestStreak || 0;

    const allTasks = await drizzleDB.query.task.findMany();
    const todayRequired = allTasks.reduce((acc, curr) => acc + curr.frequency, 0);

    const allLogsToday = await drizzleDB.query.taskLog.findMany({ where: (log, { eq }) => eq(log.date, today) });
    const todayCompleted = allLogsToday.length;

    const dailyCompletion = todayRequired > 0 ? Math.min(Math.round((todayCompleted / todayRequired) * 100), 100) : 0;

    const [pastTotals] = await drizzleDB
        .select({
            totalCompleted: sql<number>`sum(${schema.dailySnapshots.tasksCompleted})`,
            totalRequired: sql<number>`sum(${schema.dailySnapshots.totalTasksCount})`,
        })
        .from(schema.dailySnapshots)
        .where(sql`${schema.dailySnapshots.date} != ${today}`);

    const historicalCompleted = pastTotals?.totalCompleted || 0;
    const historicalRequired = pastTotals?.totalRequired || 0;

    const finalCompleted = historicalCompleted + todayCompleted;
    const finalRequired = historicalRequired + todayRequired;

    const nextAchievement = Object.entries(schema.UserMileMilestones).find(([days]) => Number(days) > longestStreak)?.[1] || "First Spark";

    const lifetimeConsistency = finalRequired > 0 ? Math.min((finalCompleted / finalRequired) * 100, 100) : 0;

    await drizzleDB.update(schema.user).set({ totalConsistency: lifetimeConsistency }).where(eq(schema.user.id, user.id));

    return { dailyCompletion, currentStreak, longestStreak, nextAchievement, lifetimeConsistency };
}
