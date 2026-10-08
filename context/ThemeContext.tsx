import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "./AuthContext";

export type ThemeMode = "light" | "dark" | "auto";

interface ThemeContextType {
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const THEME_KEY = "expense_tracker_theme_mode";

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>("auto");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const stored = await SecureStore.getItemAsync(THEME_KEY);
        if (stored) {
          setThemeMode(stored as ThemeMode);
        }
      } catch (error) {
        console.error("Failed to load theme:", error);
      }
    };
    loadTheme();
  }, []);

  useEffect(() => {
    const resolved = themeMode === "auto" ? systemColorScheme === "dark" : themeMode === "dark";
    setIsDark(resolved);
  }, [themeMode, systemColorScheme]);

  const setMode = (mode: ThemeMode) => {
    setThemeMode(mode);
    SecureStore.setItemAsync(THEME_KEY, mode).catch(() => {});
  };

  return (
    <ThemeContext.Provider value={{ themeMode, isDark, setThemeMode: setMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
