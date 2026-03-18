import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { TaskAchievementLabel } from "@/db/schema";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export async function markTaskAsCompleted(drizzleDB: ExpoSQLiteDatabase<typeof schema>, id: number) {
    const date = new Date();
    const today = date.toISOString().split("T")[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(date.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

    const task = await drizzleDB.query.task.findFirst({ where: (task, { eq }) => eq(task.id, id) });
    if (!task) return;

    const todaysLogs = await drizzleDB.query.taskLog.findMany({ where: (log, { eq, and }) => and(eq(log.date, today), eq(log.taskId, id)) });
    if (todaysLogs.length >= (task.frequency || 1)) return;

    await drizzleDB.insert(schema.taskLog).values({ taskId: id, date: today });
    const newCompletedCount = todaysLogs.length + 1;

    let updatedStreak = task.streak || 0;
    const isCompleteDay = newCompletedCount === task?.frequency;

    if (isCompleteDay) {
        const hadYesterday = await drizzleDB.query.taskLog.findFirst({ where: (log, { eq, and }) => and(eq(log.date, yesterdayStr), eq(log.taskId, id)) });

        updatedStreak = hadYesterday ? (task.streak || 0) + 1 : 1;

        await drizzleDB.update(schema.task).set({ streak: updatedStreak }).where(eq(schema.task.id, id));
    }

    const allTasks = await drizzleDB.query.task.findMany();
    const totalRequiredActions = allTasks.reduce((acc, curr) => acc + curr.frequency, 0);
    const allLogsToday = await drizzleDB.query.taskLog.findMany({ where: (log, { eq }) => eq(log.date, today) });

    const isPerfectDay = totalRequiredActions === allLogsToday.length;

    await drizzleDB
        .insert(schema.dailySnapshots)
        .values({
            date: today,
            tasksCompleted: allLogsToday.length,
            totalTasksCount: totalRequiredActions,
            completionRate: allLogsToday.length / totalRequiredActions,
            wasPerfectDay: isPerfectDay,
        })
        .onConflictDoUpdate({
            target: schema.dailySnapshots.date,
            set: {
                tasksCompleted: allLogsToday.length,
                totalTasksCount: totalRequiredActions,
                completionRate: allLogsToday.length / totalRequiredActions,
                wasPerfectDay: isPerfectDay,
            },
        });

    if (isPerfectDay) {
        const user = await drizzleDB.query.user.findFirst();

        if (user) {
            const lastUpdateStr = user.lastStreakUpdate?.toISOString().split("T")[0];

            if (today !== lastUpdateStr) {
                const yesterdaySnapshot = await drizzleDB.query.dailySnapshots.findFirst({ where: (ds, { eq }) => eq(ds.date, yesterdayStr) });

                const newCurrentStreak = yesterdaySnapshot?.wasPerfectDay ? (user.currentStreak || 0) + 1 : 1;

                await drizzleDB.update(schema.user).set({
                    currentStreak: newCurrentStreak,
                    longestStreak: Math.max(newCurrentStreak, user.longestStreak || 0),
                    perfectDays: (user.perfectDays || 0) + 1,
                    lastStreakUpdate: date,
                });
            }
        }
    }

    if (newCompletedCount === task.frequency) await getTaskBadge(drizzleDB, id, updatedStreak);
}
export async function getTaskBadge(drizzleDB: ExpoSQLiteDatabase<typeof schema>, id: number, currentStreak: number) {
    const labels: TaskAchievementLabel[] = ["Bronze", "Silver", "Gold"];
    const earned: TaskAchievementLabel[] = [];

    for (const label of labels) {
        const milestone = schema.TaskMilestones[label];

        if (currentStreak >= milestone) {
            const existing = await drizzleDB.query.taskAchievement.findFirst({ where: (ach, { eq }) => eq(ach.taskId, id) && eq(ach.label, label) });

            if (!existing) {
                await drizzleDB.insert(schema.taskAchievement).values({ taskId: id, label, date: new Date() });
                earned.push(label);
            }
        }
    }
    return earned;
}
