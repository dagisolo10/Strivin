import { useColorScheme } from "react-native";
import { createContext, ReactNode, useContext, useState } from "react";

type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
    theme: "light" | "dark";
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const systemColorScheme = useColorScheme();
    const [mode, setMode] = useState<ThemeMode>("system");

    const theme = mode === "system" ? (systemColorScheme ?? "dark") : mode;

    return <ThemeContext.Provider value={{ theme, mode, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used within a ThemeProvider");
    return context;
}
