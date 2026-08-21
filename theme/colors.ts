export interface ThemeColors {
  background: string;
  surface: string;
  header: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  danger: string;
  inputBackground: string;
}

export const lightTheme: ThemeColors = {
  background: "#F4F6FA",
  surface: "#FFFFFF",
  header: "#FFFFFF",
  text: "#1a1a2e",
  textMuted: "#888888",
  border: "#EEEEEE",
  primary: "#4f46e5",
  danger: "#dc2626",
  inputBackground: "#e4f1ff",
};

export const darkTheme: ThemeColors = {
  background: "#0f1117",
  surface: "#1a1d27",
  header: "#1a1d27",
  text: "#f5f5f7",
  textMuted: "#9aa0aa",
  border: "#2a2e3a",
  primary: "#818cf8",
  danger: "#f87171",
  inputBackground: "#232838",
};
