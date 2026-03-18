import { useTheme } from "./use-theme";
import { Colors } from "../constants/colors";

import { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";

export default function useTabOptions() {
    const { theme: colorScheme } = useTheme();

    const options: BottomTabNavigationOptions = {
        headerShown: false,

        tabBarActiveTintColor: Colors[colorScheme].tabIconSelected,
        tabBarInactiveTintColor: Colors[colorScheme].tabIconDefault,
        tabBarStyle: {
            backgroundColor: Colors[colorScheme].background,
            borderTopColor: Colors[colorScheme].border,
        },
    };

    return options;
}
