import { Tabs } from "expo-router";
import { TaskProvider } from "@/context/context";
import useTabOptions from "@/hooks/use-tab-options";
import { Ionicons } from "@/components/ui/themed-icon";

export default function TabLayout() {
    return (
        <TaskProvider>
            <Tabs screenOptions={useTabOptions()}>
                <Tabs.Screen name="tasks" options={{ title: "Home", tabBarIcon: ({ color }) => <Ionicons name="home" color={color} /> }} />
                <Tabs.Screen name="milestones" options={{ title: "Milestones", tabBarIcon: ({ color }) => <Ionicons name="rocket-sharp" color={color} /> }} />
                <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color }) => <Ionicons name="person" color={color} /> }} />
                <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: ({ color }) => <Ionicons name="settings" color={color} /> }} />
            </Tabs>
        </TaskProvider>
    );
}
