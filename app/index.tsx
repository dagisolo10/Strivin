import * as schema from "@/db/schema";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import * as ImagePicker from "expo-image-picker";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { Text } from "@/components/ui/themed-text";
import { View } from "@/components/ui/themed-view";
import { Ionicons } from "@/components/ui/themed-icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, Image, Pressable, TextInput, ToastAndroid, TouchableOpacity } from "react-native";
import Animated, { useAnimatedStyle, withRepeat, withSequence, FadeInRight, FadeInUp, FadeOutLeft, FadeOutUp, withTiming, useSharedValue } from "react-native-reanimated";

const TOTAL_STEPS = 4;

const STEP_CONTENT = {
    0: { title: "Welcome to Strivin", subtitle: "Let's get your profile set up." },
    1: { title: "The Basics.", subtitle: "How should we address you?" },
    2: { title: "Age is a Number.", subtitle: "This helps us calibrate your goals." },
    3: { title: "Identity.", subtitle: "Add a profile picture (Optional)." },
    4: { title: "You're All Set.", subtitle: "Ready to start your journey?" },
};

export default function HomeScreen() {
    const db = useSQLiteContext();
    const drizzleDB = drizzle(db, { schema });
    const [isLoading, setIsLoading] = useState(true);
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({ name: "", age: "", avatar: "" });

    const router = useRouter();

    function nextStep() {
        if (step === 1 && !formData.name) return ToastAndroid.showWithGravity("Please enter your name", ToastAndroid.LONG, ToastAndroid.CENTER);
        if (step < TOTAL_STEPS) setStep((step) => step + 1);
        else handleFinish();
    }

    async function handleFinish() {
        try {
            await drizzleDB.insert(schema.user).values({ name: formData.name, age: parseInt(formData.age) || 0, avatar: formData.avatar });
            ToastAndroid.show("Welcome aboard, " + formData.name + "!", ToastAndroid.LONG);
            router.replace("/(tabs)/tasks");
        } catch (e) {
            console.error("Error in handleFinish", e);
            ToastAndroid.show("Error saving profile", ToastAndroid.SHORT);
        }
    }

    const translateY = useSharedValue(0);
    const bobbingStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

    useEffect(() => {
        async function checkProfile() {
            try {
                const existingUser = await drizzleDB.query.user.findFirst();
                if (existingUser) router.replace("/(tabs)/tasks");
            } catch (e) {
                console.error("Profile check failed", e);
            } finally {
                setIsLoading(false);
            }
        }
        checkProfile();
    }, [drizzleDB.query.user, router]);

    useEffect(() => {
        translateY.value = withRepeat(withSequence(withTiming(-15, { duration: 1200 }), withTiming(0, { duration: 1200 })), -1, true);
    }, [translateY]);

    if (isLoading) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="white" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 items-center gap-4 p-6 pt-48">
            {step > 0 && (
                <Animated.View entering={FadeInUp.duration(100)} exiting={FadeOutUp} className="mb-8 h-1 w-10/12 rounded-full bg-gray-800">
                    <View className="h-full rounded-full bg-blue-500" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
                </Animated.View>
            )}

            <View className="flex items-center">
                <Text type="title" className="tracking-wide">
                    {STEP_CONTENT[step as keyof typeof STEP_CONTENT].title}
                </Text>
                <Text className="mt-2 text-gray-400">{STEP_CONTENT[step as keyof typeof STEP_CONTENT].subtitle}</Text>
            </View>

            <View>
                {step === 0 && (
                    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} className="items-center justify-center py-10">
                        <Animated.View style={bobbingStyle}>
                            <Ionicons name="rocket-sharp" size={80} color="#3b82f6" />
                        </Animated.View>
                    </Animated.View>
                )}
                {step === 1 && <NameStep value={formData.name} onChange={(val) => setFormData({ ...formData, name: val })} />}
                {step === 2 && <AgeStep value={formData.age} onChange={(val) => setFormData({ ...formData, age: val })} />}
                {step === 3 && <PhotoStep value={formData.avatar} onChange={(val) => setFormData({ ...formData, avatar: val })} />}
            </View>

            <View className="mt-4 flex flex-row items-center justify-between">
                {step > 0 && (
                    <Pressable onPress={() => setStep((step) => (step > 0 ? step - 1 : step))} className="flex flex-row items-center gap-2 rounded-full border px-6 py-3">
                        <Ionicons name="arrow-back" color="white" />
                        <Text className="font-bold">Back</Text>
                    </Pressable>
                )}

                <Pressable onPress={nextStep} className="flex flex-row items-center gap-2 rounded-full border bg-blue-500 px-6 py-3">
                    <Text className="font-bold">{step === 0 ? "Get Started" : step === TOTAL_STEPS ? "Finish" : "Continue"}</Text>
                    <Ionicons name="arrow-forward" color="white" />
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

function NameStep({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    return (
        <Animated.View entering={FadeInRight.duration(400)} exiting={FadeOutLeft} className="w-64 items-center justify-center">
            <Text className="mb-2 text-gray-400">What&apos;s your name?</Text>
            <TextInput className="w-full border-b border-gray-700 text-xl font-bold text-white focus:border-blue-500" placeholder="Enter name..." placeholderTextColor="#333" value={value} onChangeText={onChange} autoFocus />
        </Animated.View>
    );
}

function AgeStep({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    return (
        <Animated.View entering={FadeInRight.duration(400)} exiting={FadeOutLeft} className="w-64 items-center justify-center">
            <Text className="mb-2 text-gray-400">How old are you?</Text>
            <TextInput
                className="w-12 border-b border-gray-700 text-center text-3xl font-bold text-white focus:border-blue-500"
                placeholder="21"
                placeholderTextColor="#333"
                value={value}
                onChangeText={onChange}
                keyboardType="numeric"
                maxLength={2}
                autoFocus
            />
        </Animated.View>
    );
}

function PhotoStep({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    const handlePick = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });
        if (!result.canceled) {
            onChange(result.assets[0].uri);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    return (
        <Animated.View entering={FadeInRight} exiting={FadeOutLeft} className="items-center justify-center">
            <TouchableOpacity onPress={handlePick} className="relative">
                <View className="size-32 overflow-hidden rounded-[32px] border-2 border-dashed border-slate-700 bg-slate-800/50 p-1">
                    {value ? (
                        <Image source={{ uri: value }} className="size-full rounded-[28px]" />
                    ) : (
                        <View className="size-full items-center justify-center">
                            <Ionicons name="camera-outline" size={40} color="#475569" />
                        </View>
                    )}
                </View>
                <View className="absolute -bottom-2 -right-2 size-10 items-center justify-center rounded-2xl border-2 border-black bg-blue-500">
                    <Ionicons name="add" size={24} color="white" />
                </View>
            </TouchableOpacity>
            <Text className="mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Tap to upload</Text>
        </Animated.View>
    );
}
