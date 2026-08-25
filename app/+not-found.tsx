import { View, Text, StyleSheet } from "react-native";
import { Link } from "expo-router";
import CustomButton from "@/components/CustomButton";
import { useAppTheme } from "@/theme/useAppTheme";

export default function NotFoundScreen() {
  const theme = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>404</Text>
      <Text style={[styles.message, { color: theme.textMuted }]}>
        This page doesn&apos;t exist or has been moved.
      </Text>
      <Link href="/(root)/Home" asChild>
        <CustomButton label="Go Home" onPress={() => {}} />
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 72,
    fontWeight: "bold",
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 32,
  },
});
