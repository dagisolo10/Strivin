import "./global.css";
import "react-native-reanimated";
import "react-native-gesture-handler";

import { Stack } from "expo-router";
import { Suspense, useMemo } from "react";
import { StatusBar } from "expo-status-bar";
import migrations from "@/drizzle/migrations";
import { ActivityIndicator } from "react-native";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { ThemeProvider } from "@react-navigation/native";
import { useDrizzleStudio } from "expo-drizzle-studio-plugin";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { CustomDarkTheme, CustomLightTheme } from "@/constants/themes";
import { ThemeProvider as CustomThemeProvider, useTheme } from "@/hooks/use-theme";

const DATABASE_NAME = "strivin.db";

function RootContent() {
    const { theme } = useTheme();

    const expoDB = useMemo(() => openDatabaseSync(DATABASE_NAME), []);
    const db = useMemo(() => drizzle(expoDB), [expoDB]);
    const { success, error } = useMigrations(db, migrations);
    useDrizzleStudio(success ? expoDB : null);

    if (error) {
        return (
            <View className="flex-1 items-center justify-center">
                <Text className="text-red-500">Migration Error: {error.message}</Text>
            </View>
        );
    }

    if (!success) {
        return (
            <View className="flex-1 items-center justify-center bg-slate-950">
                <ActivityIndicator size="small" color="#3b82f6" />
                <Text className="mt-4 text-slate-400">Initializing Protocol...</Text>
            </View>
        );
    }

    return (
        <ThemeProvider value={theme === "dark" ? CustomDarkTheme : CustomLightTheme}>
            <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style={theme === "dark" ? "light" : "dark"} />
        </ThemeProvider>
    );
}

export default function RootLayout() {
    return (
        <Suspense fallback={<ActivityIndicator size="large" />}>
            <SQLiteProvider databaseName={DATABASE_NAME} options={{ enableChangeListener: true }} useSuspense>
                <CustomThemeProvider>
                    <RootContent />
                </CustomThemeProvider>
            </SQLiteProvider>
        </Suspense>
    );
}
