import { Platform } from "react-native";

export const Colors = {
    light: {
        background: "#FFFFFF",
        foreground: "#0F172A",

        primary: "#0070cc",
        primaryForeground: "#FFFFFF",

        secondary: "#d94848",
        secondaryForeground: "#FFFFFF",

        accent: "#0EA5E9",
        accentForeground: "#FFFFFF",

        muted: "#a9c2da",
        mutedForeground: "#64748B",
        border: "#dde4ee",

        destructive: "#E11D48",
        destructiveForeground: "#FAFAFA",

        icon: "#64748B",
        tabIconDefault: "#94A3B8",
        tabIconSelected: "#0070cc",
    },
    dark: {
        background: "#050505",
        foreground: "#F8FAFC",

        primary: "#0070cc",
        primaryForeground: "#FFFFFF",

        secondary: "#d94848",
        secondaryForeground: "#FFFFFF",

        accent: "#38BDF8",
        accentForeground: "#0F172A",

        muted: "#1E293B",
        mutedForeground: "#94A3B8",
        border: "#243347",

        destructive: "#F43F5E",
        destructiveForeground: "#FFFFFF",

        icon: "#94A3B8",
        tabIconDefault: "#475569",
        tabIconSelected: "#0070cc",
    },
};

export const Fonts = Platform.select({
    ios: {
        /** iOS `UIFontDescriptorSystemDesignDefault` */
        sans: "system-ui",
        /** iOS `UIFontDescriptorSystemDesignSerif` */
        serif: "ui-serif",
        /** iOS `UIFontDescriptorSystemDesignRounded` */
        rounded: "ui-rounded",
        /** iOS `UIFontDescriptorSystemDesignMonospaced` */
        mono: "ui-monospace",
    },
    default: {
        sans: "normal",
        serif: "serif",
        rounded: "normal",
        mono: "monospace",
    },
    web: {
        sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        serif: "Georgia, 'Times New Roman', serif",
        rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
        mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    },
});
