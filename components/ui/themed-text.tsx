import { useThemeColor } from "@/hooks/use-theme-color";
import { StyleSheet, Text as MainText, type TextProps } from "react-native";

export type ThemedTextProps = TextProps & {
    lightColor?: string;
    darkColor?: string;
    type?: "default" | "title" | "defaultSemiBold" | "subtitle" | "link";
    className?: string;
};

export function Text({ style, className, lightColor, darkColor, type = "default", ...rest }: ThemedTextProps) {
    const color = useThemeColor({ light: lightColor, dark: darkColor }, "foreground");
    const hasColorClass = className && /\btext-(?:black|white|[a-z]+-\d{2,3}|primary|muted|accent|foreground)\b/.test(className);

    return (
        <MainText
            className={className}
            style={[
                !hasColorClass && { color },
                type === "default" && styles.default,
                type === "title" && styles.title,
                type === "defaultSemiBold" && styles.defaultSemiBold,
                type === "subtitle" && styles.subtitle,
                type === "link" && styles.link,
                style,
            ]}
            {...rest}
        />
    );
}

const styles = StyleSheet.create({
    default: {
        fontSize: 16,
    },
    defaultSemiBold: {
        fontSize: 16,
        fontWeight: "600",
    },
    title: {
        fontSize: 32,
        fontWeight: "bold",
        lineHeight: 36,
    },
    subtitle: {
        fontSize: 20,
        fontWeight: "bold",
    },
    link: {
        fontSize: 16,
        lineHeight: 24,
    },
});
