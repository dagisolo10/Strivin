import { Colors } from "./colors";

import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme, Theme } from "@react-navigation/native";

export const CustomDarkTheme: Theme = {
    ...NavDarkTheme,
    colors: {
        ...NavDarkTheme.colors,
        primary: Colors.dark.primary,
        background: Colors.dark.background,
        card: Colors.dark.secondary,
        text: Colors.dark.foreground,
        border: Colors.dark.border,
        notification: Colors.dark.destructive,
    },
};

export const CustomLightTheme: Theme = {
    ...NavDefaultTheme,
    colors: {
        ...NavDefaultTheme.colors,
        primary: Colors.light.primary,
        background: Colors.light.background,
        card: Colors.light.secondary,
        text: Colors.light.foreground,
        border: Colors.light.border,
        notification: Colors.light.destructive,
    },
};
