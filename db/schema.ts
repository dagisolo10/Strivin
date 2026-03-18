import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const TaskMilestones = { Bronze: 30, Silver: 45, Gold: 60 } as const;
export const UserMileMilestones = { 14: "First Spark", 30: "Dedicated", 90: "Persistent", 180: "Iron Will", 365: "Immortal" } as const;

export type UserMileMilestoneDays = keyof typeof UserMileMilestones;
export type UserMilestoneLabel = (typeof UserMileMilestones)[UserMileMilestoneDays];
export type TaskAchievementLabel = "Gold" | "Silver" | "Bronze";

export const user = sqliteTable("user", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    age: integer("age"),
    avatar: text("avatar"),
    currentStreak: integer("currentStreak").default(0),
    longestStreak: integer("longestStreak").default(0),
    perfectDays: integer("perfectDays").default(0),
    createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()),
    lastStreakUpdate: integer("lastStreakUpdate", { mode: "timestamp" }),
    totalConsistency: real("totalConsistency").default(0),
});

export const dailySnapshots = sqliteTable("dailySnapshots", {
    date: text("date").primaryKey(),
    completionRate: real("completionRate"),
    tasksCompleted: integer("tasksCompleted"),
    totalTasksCount: integer("totalTasksCount"),
    wasPerfectDay: integer("wasPerfectDay", { mode: "boolean" }).default(false),
});

export const task = sqliteTable("task", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    frequency: integer("frequency").notNull().default(1),
    streak: integer("streak").default(0),
    createdAt: integer("createdAt", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const taskLog = sqliteTable("taskLog", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    taskId: integer("taskId")
        .notNull()
        .references(() => task.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
});
// (table) => [uniqueIndex("unique_task_log").on(table.taskId, table.date)],

export const taskAchievement = sqliteTable("taskAchievement", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    taskId: integer("taskId")
        .notNull()
        .references(() => task.id, { onDelete: "cascade" }),
    label: text("label").$type<TaskAchievementLabel>(),
    date: integer("date", { mode: "timestamp" }).notNull(),
});

export type User = typeof user.$inferSelect;
export type Task = typeof task.$inferSelect;
export type TaskLog = typeof taskLog.$inferSelect;
export type TaskAchievement = typeof taskAchievement.$inferSelect;
