import { useTheme } from "@/context/ThemeContext";
import { darkTheme, lightTheme, ThemeColors } from "./colors";

export const useAppTheme = (): ThemeColors => {
  const { isDark } = useTheme();
  return isDark ? darkTheme : lightTheme;
};
