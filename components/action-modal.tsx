import React from "react";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/ui/themed-text";
import { Modal, View, TouchableOpacity } from "react-native";

type ActionTag = "task" | "reset" | "wipe";

interface ActionModalProps {
    visible: boolean;
    tag: ActionTag;
    onConfirm: () => void;
    onClose: () => void;
}

export function ActionModal({ visible, tag, onConfirm, onClose }: ActionModalProps) {
    const config = {
        task: {
            title: "Terminate Task",
            desc: "This will permanently remove this objective from your protocol.",
            icon: "trash-outline" as const,
            color: "text-red-500",
            btn: "bg-red-500",
            confirmText: "Delete",
        },
        reset: {
            title: "Reset Streaks",
            desc: "All progress data will be cleared. Statistics will return to zero.",
            icon: "refresh-circle-outline" as const,
            color: "text-orange-500",
            btn: "bg-orange-500",
            confirmText: "Reset",
        },
        wipe: {
            title: "System Wipe",
            desc: "CRITICAL: This will factory reset all user data and settings.",
            icon: "warning-outline" as const,
            color: "text-red-600",
            btn: "bg-red-600",
            confirmText: "Wipe System",
        },
    }[tag];

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View className="flex-1 items-center justify-center bg-black/60 px-6">
                <View className="w-full rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl">
                    <View className="mb-4 items-center">
                        <View className={cn("size-16 items-center justify-center rounded-2xl bg-slate-800")}>
                            <Ionicons name={config.icon} size={32} color={tag === "reset" ? "#f97316" : "#ef4444"} />
                        </View>
                    </View>

                    <Text className={cn("mb-2 text-center text-xl font-black uppercase tracking-widest", config.color)}>{config.title}</Text>

                    <Text className="mb-8 text-center leading-5 text-slate-400">{config.desc}</Text>

                    <View className="gap-3">
                        <TouchableOpacity onPress={onConfirm} className={cn("h-14 items-center justify-center rounded-2xl", config.btn)}>
                            <Text className="font-bold uppercase tracking-widest text-white">{config.confirmText}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={onClose} className="h-14 items-center justify-center rounded-2xl border border-slate-800 bg-transparent">
                            <Text className="font-bold uppercase tracking-widest text-slate-500">Abort</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
