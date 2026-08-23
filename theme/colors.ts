export interface ThemeColors {
  background: string;
  surface: string;
  header: string;
  text: string;
  textMuted: string;
  border: string;
  divider: string;
  primary: string;
  danger: string;
  inputBackground: string;
  inputBorder: string;
  iconBackground: string;
  chipBackground: string;
  success: string;
}

export const lightTheme: ThemeColors = {
  background: "#F4F6FA",
  surface: "#FFFFFF",
  header: "#FFFFFF",
  text: "#2b2f3a",
  textMuted: "#6b7280",
  border: "#E6E9F0",
  divider: "#EEF1F6",
  primary: "#4f46e5",
  danger: "#dc2626",
  inputBackground: "#EEF3FB",
  inputBorder: "#D5DEEC",
  iconBackground: "#EEF1FF",
  chipBackground: "#EEF1FF",
  success: "#16a34a",
};

export const darkTheme: ThemeColors = {
  background: "#0f1117",
  surface: "#1a1d27",
  header: "#1a1d27",
  text: "#E6E8EE",
  textMuted: "#9aa0aa",
  border: "#2a2e3a",
  divider: "#23262f",
  primary: "#818cf8",
  danger: "#f87171",
  inputBackground: "#232838",
  inputBorder: "#333848",
  iconBackground: "#262a3a",
  chipBackground: "#262a3a",
  success: "#4ade80",
};
