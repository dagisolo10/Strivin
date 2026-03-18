import { useThemeColor } from "@/hooks/use-theme-color";
import { Ionicons as MainIcons } from "@expo/vector-icons";

type ThemedIconProps = {
    name: keyof typeof MainIcons.glyphMap;
    size?: number;
    color?: string;
};

export function Ionicons({ name, size = 24, color }: ThemedIconProps) {
    const themeColor = useThemeColor({}, "icon");

    return <MainIcons name={name} size={size} color={color ?? themeColor} />;
}
