import { useThemeColor } from "@/hooks/use-theme-color";
import { View as MainView, type ViewProps } from "react-native";

export type ThemedViewProps = ViewProps & {
    lightColor?: string;
    darkColor?: string;
    className?: string;
};

export function View({ style, className, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
    const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, "background");
    const hasColorClass = className?.includes("bg-");

    return <MainView className={className} style={[!hasColorClass && { backgroundColor }, style]} {...otherProps} />;
}
