import * as z from "zod";
import { task } from "@/db/schema";
import * as schema from "@/db/schema";
import React, { useState } from "react";
import useTask from "@/context/context";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { syncTodaySnapshot } from "@/db/update-snapshot";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Modal, Pressable, TextInput, ToastAndroid } from "react-native";

const taskSchema = z.object({ name: z.string().min(3, "Task name is too short"), frequency: z.string().regex(/^\d+$/, "Must be a number") });

type TaskFormData = z.infer<typeof taskSchema>;

export default function TaskModal() {
    const db = useSQLiteContext();
    const [visible, setVisible] = useState(false);
    const drizzleDB = drizzle(db, { schema });

    const { refreshDashboard, refreshProfile, refreshTask } = useTask();

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<TaskFormData>({ resolver: zodResolver(taskSchema), defaultValues: { name: "", frequency: "" } });

    async function onTaskAdd(data: TaskFormData) {
        try {
            await drizzleDB.insert(task).values({ name: data.name, frequency: Number(data.frequency) });
            await syncTodaySnapshot(drizzleDB);
            await refreshDashboard();
            await refreshProfile();
            await refreshTask();

            reset();
            setVisible(false);
            ToastAndroid.show(data.name + " is added to your routine", ToastAndroid.LONG);
        } catch (e) {
            console.error("Error in add task", e);
            ToastAndroid.show("Error adding task", ToastAndroid.SHORT);
        }
    }

    return (
        <GestureHandlerRootView className="flex-1">
            <View className="flex-1 items-center justify-center bg-transparent">
                <View className="bg-transparent">
                    <Pressable onPress={() => setVisible(true)} className="size-16 items-center justify-center rounded-full bg-blue-600">
                        <Ionicons name="add" size={32} color="white" />
                    </Pressable>
                </View>

                <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={() => setVisible(false)}>
                    <Pressable className="flex-1 items-center justify-center bg-black/60 px-6" onPress={() => setVisible(false)}>
                        <Pressable className="w-full gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6" onPress={(e) => e.stopPropagation()}>
                            <View className="flex-row items-center justify-between bg-transparent">
                                <Text type="subtitle">New Task</Text>

                                <Pressable onPress={() => setVisible(false)}>
                                    <Ionicons name="close" size={18} color="white" />
                                </Pressable>
                            </View>

                            <Text className="text-slate-400">Add a new habit to your daily protocol.</Text>

                            <Controller
                                control={control}
                                name="name"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <TextInput className="rounded-2xl border border-slate-500 px-4 text-white caret-white" placeholder="task name" placeholderTextColor="#717378" autoFocus onBlur={onBlur} onChangeText={onChange} value={value} />
                                )}
                            />
                            {errors.name && <Text className="text-red-500">{errors.name.message}</Text>}

                            <Controller
                                control={control}
                                name="frequency"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <TextInput
                                        keyboardType="numeric"
                                        className="rounded-2xl border border-slate-500 px-4 text-white caret-white"
                                        placeholder="frequency"
                                        placeholderTextColor="#717378"
                                        onBlur={onBlur}
                                        onChangeText={onChange}
                                        value={value}
                                    />
                                )}
                            />
                            {errors.frequency && <Text className="text-red-500">{errors.frequency.message}</Text>}

                            <Pressable onPress={handleSubmit(onTaskAdd)} className="rounded-2xl bg-blue-600 p-4">
                                <Text className="text-center font-bold">Add Task</Text>
                            </Pressable>
                        </Pressable>
                    </Pressable>
                </Modal>
            </View>
        </GestureHandlerRootView>
    );
}
