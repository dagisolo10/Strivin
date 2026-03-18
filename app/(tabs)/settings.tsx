import { cn } from "@/lib/utils";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import useTask from "@/context/context";
import { useEffect, useState } from "react";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import * as ImagePicker from "expo-image-picker";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { ActionModal } from "@/components/action-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import { drizzle, useLiveQuery } from "drizzle-orm/expo-sqlite";
import { ScrollView, TextInput, TouchableOpacity, Image, Alert, Switch, ToastAndroid } from "react-native";

export default function SettingsScreen() {
    const { theme, setMode } = useTheme();
    const { refreshDashboard, refreshProfile, refreshTask } = useTask();

    const db = useSQLiteContext();
    const drizzleDB = drizzle(db, { schema });
    const { data: user } = useLiveQuery(drizzleDB.query.user.findFirst());

    const [formData, setFormData] = useState({ name: user?.name ?? "", age: user?.age?.toString() ?? "" });
    const [isUpdating, setIsUpdating] = useState(false);
    const [image, setImage] = useState<string | null>(null);
    const [modalConfig, setModalConfig] = useState<{ visible: boolean; tag: "task" | "reset" | "wipe"; targetId?: number }>({ visible: false, tag: "task" });

    const router = useRouter();

    useEffect(() => {
        if (user) {
            setFormData({ name: user.name ?? "", age: user.age?.toString() ?? "" });
            setImage(user.avatar ?? null);
        }
    }, [user]);

    const triggerHaptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.5 });

        if (!result.canceled) {
            setImage(null);
            setImage(result.assets[0].uri);
            triggerHaptic();
            if (user?.id) await drizzleDB.update(schema.user).set({ avatar: result.assets[0].uri }).where(eq(schema.user.id, user.id));
        }
    };

    const handleSync = async () => {
        if (!user) return;
        setIsUpdating(true);
        triggerHaptic();

        try {
            await drizzleDB
                .update(schema.user)
                .set({ name: formData.name, age: Number(formData.age) })
                .where(eq(schema.user.id, user.id));

            await new Promise((resolve) => setTimeout(resolve, 800));

            await refreshProfile();
            ToastAndroid.show("System Updated", ToastAndroid.SHORT);
        } catch {
            Alert.alert("Sync Error", "Failed to update protocol.");
        } finally {
            setIsUpdating(false);
        }
    };

    const confirmReset = async () => {
        try {
            triggerHaptic();
            await drizzleDB.update(schema.user).set({ currentStreak: 0, longestStreak: 0, perfectDays: 0 });
            await drizzleDB.update(schema.dailySnapshots).set({ wasPerfectDay: false });
            await drizzleDB.update(schema.task).set({ streak: 0 });
            await drizzleDB.delete(schema.taskLog);

            await refreshDashboard();
            ToastAndroid.show("Streaks Reset", ToastAndroid.SHORT);
        } catch {
            Alert.alert("System Error", "Failed to clear task data.");
        }
    };

    const handleWipeSystem = async () => {
        try {
            triggerHaptic();
            await drizzleDB.delete(schema.task);
            await drizzleDB.delete(schema.taskLog);
            await drizzleDB.delete(schema.dailySnapshots);
            await drizzleDB.delete(schema.taskAchievement);

            await refreshDashboard();
            await refreshTask();
            router.replace("/(tabs)/tasks");

            ToastAndroid.show("System Purged", ToastAndroid.SHORT);
        } catch (e) {
            console.error(e);
        }
    };

    const openAlert = (tag: "task" | "reset" | "wipe") => {
        triggerHaptic();
        setModalConfig({ visible: true, tag });
    };

    return (
        <SafeAreaView className="flex-1">
            <ScrollView className="flex-1 px-4 py-8" showsVerticalScrollIndicator={false}>
                <Text type="subtitle" className="mb-6 text-center font-black uppercase tracking-[0.2em] text-slate-500">
                    System Configuration
                </Text>

                <View className="mb-6 rounded-[32px] border border-slate-800 p-6">
                    <View className="mb-8 flex-row items-center gap-5">
                        <TouchableOpacity onPress={handlePickImage} className="relative">
                            <View className="size-20 overflow-hidden rounded-2xl border-2 border-slate-700 bg-transparent p-1">
                                <Image source={image ? { uri: image } : require("@/assets/toji 3.jpg")} className="size-full rounded-xl" />
                            </View>

                            <View className="absolute -bottom-2 -right-2 size-8 items-center justify-center rounded-lg border border-black bg-slate-700">
                                <Ionicons name="create-outline" size={16} color="white" />
                            </View>
                        </TouchableOpacity>

                        <View className="bg-transparent">
                            <Text className="text-xl font-bold uppercase italic">{user?.name}</Text>
                            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Subject ID: {user?.id}</Text>
                        </View>
                    </View>

                    <View className="gap-4">
                        <View className="gap-2">
                            <Text style={{ fontSize: 12 }} className="ml-1 uppercase tracking-widest text-slate-600">
                                Username
                            </Text>
                            <TextInput
                                className="h-12 rounded-2xl border border-slate-800 bg-slate-800/50 px-4 font-bold text-slate-300"
                                defaultValue={user?.name}
                                onChangeText={(value) => setFormData({ ...formData, name: value })}
                                placeholderTextColor="#475569"
                            />
                        </View>

                        <View className="gap-2">
                            <Text style={{ fontSize: 12 }} className="ml-1 uppercase tracking-widest text-slate-600">
                                Age
                            </Text>
                            <TextInput
                                className="h-12 rounded-2xl border border-slate-800 bg-slate-800/50 px-4 font-bold text-slate-300"
                                defaultValue={user?.age?.toString()}
                                onChangeText={(value) => setFormData({ ...formData, age: value })}
                                keyboardType="numeric"
                            />
                        </View>

                        <TouchableOpacity onPress={handleSync} disabled={isUpdating} className={cn(isUpdating ? "bg-slate-800" : "bg-blue-500", "h-12 flex-row items-center justify-center rounded-2xl")}>
                            <Text style={{ fontSize: 15 }} className="uppercase tracking-widest">
                                {isUpdating ? "Syncing..." : "Sync Profile"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text className="mb-3 ml-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Preferences</Text>

                <View className="mb-6 rounded-[24px] border border-slate-800 bg-slate-900/50 p-2">
                    <View className="flex-row items-center justify-between rounded-2xl bg-slate-800/30 p-4">
                        <View className="flex-row items-center gap-4 bg-transparent">
                            <View className="size-10 items-center justify-center rounded-xl bg-blue-500/20">
                                <Ionicons name="moon" size={20} color="#60a5fa" />
                            </View>

                            <Text className="font-bold text-white">Dark Mode</Text>
                        </View>

                        <Switch value={theme === "dark"} onValueChange={(val) => setMode(val ? "dark" : "light")} trackColor={{ false: "#334155", true: "#2563eb" }} />
                    </View>
                </View>

                <Text className="mb-3 ml-2 text-[10px] font-black uppercase tracking-widest text-red-500">Danger Zone</Text>

                <View className="mb-10 overflow-hidden rounded-[24px] border border-red-900/20 bg-red-900/10">
                    <TouchableOpacity onPress={() => openAlert("reset")} className="flex-row items-center justify-between border-b border-red-900/10 p-4">
                        <Text className="font-bold uppercase text-red-500/70">Reset All Streaks</Text>
                        <Ionicons name="refresh-circle-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => openAlert("wipe")} className="flex-row items-center justify-between p-4">
                        <Text className="font-bold uppercase text-red-500/70">Wipe Entire System</Text>
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                <ActionModal
                    visible={modalConfig.visible}
                    tag={modalConfig.tag}
                    onClose={() => setModalConfig({ ...modalConfig, visible: false })}
                    onConfirm={async () => {
                        const { tag, targetId } = modalConfig;
                        setModalConfig({ ...modalConfig, visible: false });

                        if (tag === "reset") await confirmReset();
                        if (tag === "wipe") await handleWipeSystem();
                        if (tag === "task" && targetId) {
                            await drizzleDB.delete(schema.task).where(eq(schema.task.id, targetId));
                            await refreshDashboard();
                        }
                    }}
                />
            </ScrollView>
        </SafeAreaView>
    );
}
