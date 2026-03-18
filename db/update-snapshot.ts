import * as schema from "@/db/schema";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export async function syncTodaySnapshot(drizzleDB: ExpoSQLiteDatabase<typeof schema>) {
    const today = new Date().toISOString().split("T")[0];

    const allTasks = await drizzleDB.query.task.findMany();
    const totalRequired = allTasks.reduce((acc, curr) => acc + curr.frequency, 0);

    const logsToday = await drizzleDB.query.taskLog.findMany({
        where: (log, { eq }) => eq(log.date, today),
    });
    const totalCompleted = logsToday.length;

    const rate = totalRequired > 0 ? totalCompleted / totalRequired : 0;

    await drizzleDB
        .insert(schema.dailySnapshots)
        .values({
            date: today,
            tasksCompleted: totalCompleted,
            totalTasksCount: totalRequired,
            completionRate: rate,
            wasPerfectDay: rate >= 1,
        })
        .onConflictDoUpdate({
            target: schema.dailySnapshots.date,
            set: {
                tasksCompleted: totalCompleted,
                totalTasksCount: totalRequired,
                completionRate: rate,
                wasPerfectDay: rate >= 1,
            },
        });
}
