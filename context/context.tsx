import * as schema from "@/db/schema";
import { useSQLiteContext } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { getDashboardStats } from "@/db/task-stats";
import { getProfileStats } from "@/db/profile-stats";
import React, { useState, createContext, useEffect, ReactNode, useMemo, useCallback, useContext } from "react";

type DashboardData = Awaited<ReturnType<typeof getDashboardStats>>;
type ProfileData = Awaited<ReturnType<typeof getProfileStats>>;

interface TaskContextProp {
    dashboardStats: DashboardData;
    profileStats: ProfileData | null;
    tasks: schema.Task[];
    refreshDashboard: () => Promise<void>;
    refreshProfile: () => Promise<void>;
    refreshTask: () => Promise<void>;
}

const TaskContext = createContext<TaskContextProp | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
    const [tasks, setTasks] = useState<schema.Task[]>([]);
    const [profileStats, setProfileStats] = useState<ProfileData | null>(null);
    const [dashboardStats, setDashboardStats] = useState<DashboardData>({ dailyCompletion: 0, currentStreak: 0, longestStreak: 0, nextAchievement: "First Spark", lifetimeConsistency: 0 });

    const db = useSQLiteContext();
    const drizzleDB = drizzle(db, { schema });

    const refreshDashboard = useCallback(async () => setDashboardStats(await getDashboardStats(drizzleDB)), [drizzleDB]);
    const refreshProfile = useCallback(async () => setProfileStats(await getProfileStats(drizzleDB)), [drizzleDB]);
    const refreshTask = useCallback(async () => setTasks(await drizzleDB.query.task.findMany()), [drizzleDB.query.task]);

    useEffect(() => {
        const init = async () => await Promise.all([refreshDashboard(), refreshProfile()]);
        init();
    }, [refreshDashboard, refreshProfile]);

    const value = useMemo(() => ({ dashboardStats, refreshDashboard, profileStats, refreshProfile, tasks, refreshTask }), [dashboardStats, profileStats, refreshDashboard, refreshProfile, refreshTask, tasks]);

    return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export default function useTask() {
    const context = useContext(TaskContext);
    if (!context) throw new Error("useStats must be used within a StatsContextProvider");
    return context;
}
