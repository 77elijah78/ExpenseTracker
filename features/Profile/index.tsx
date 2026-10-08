import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import CustomButton from "@/components/CustomButton";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

export default function ProfileScreen() {
  const { height, width } = useWindowDimensions();
  const theme = useAppTheme();
  const { userId, user, logout } = useAuth();
  const [streak, setStreak] = useState<{ current: number; longest: number }>({ current: 0, longest: 0 });

  useEffect(() => {
    (async () => {
      try {
        const { getStreakQuery } = await import("@/database/queries");
        const s = await getStreakQuery(userId);
        if (s) setStreak({ current: s.current_streak, longest: s.longest_streak });
      } catch {
        // ignore
      }
    })();
  }, [userId]);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const StatCard = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <View style={styles.statCard}>
      <Ionicons name={icon as any} size={24} color={theme.primary} />
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );

  const MenuItem = ({ icon, title, subtitle, onPress, destructive }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    destructive?: boolean;
  }) => (
    <TouchableOpacity style={[styles.menuItem, { borderBottomColor: theme.divider }]} onPress={onPress}>
      <View style={styles.menuItemLeft}>
         <View style={[styles.menuIconContainer, destructive && styles.destructiveIcon, { backgroundColor: destructive ? theme.danger + "20" : theme.iconBackground }]}>
          <Ionicons name={icon as any} size={22} color={destructive ? theme.danger : theme.primary} />
        </View>
        <View>
          <Text style={[styles.menuItemTitle, destructive && styles.destructiveText, { color: destructive ? theme.danger : theme.text }]}>
            {title}
          </Text>
          {subtitle && <Text style={[styles.menuItemSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.profileHeader, { backgroundColor: theme.surface }]}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarText}>
              {user ? getInitials(user.name) : "U"}
            </Text>
          </View>
          <Text style={[styles.profileName, { color: theme.text }]}>{user?.name || "User"}</Text>
          <Text style={[styles.profileEmail, { color: theme.textMuted }]}>{user?.email || "user@example.com"}</Text>
        </View>

        <View style={[styles.streakCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="flame" size={28} color="#f59e0b" />
          <View style={{ marginLeft: 12 }}>
            <Text style={[styles.streakValue, { color: theme.text }]}>{streak.current} day{streak.current === 1 ? "" : "s"}</Text>
            <Text style={[styles.streakLabel, { color: theme.textMuted }]}>Logging streak · best {streak.longest}</Text>
          </View>
        </View>

        <View style={[styles.statsRow, { backgroundColor: theme.surface }]}>
          <StatCard icon="calendar-outline" label="Member Since" value="2024" />
          <StatCard icon="receipt-outline" label="Total Expenses" value="0" />
          <StatCard icon="wallet-outline" label="This Month" value="$0" />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Account</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <MenuItem
              icon="person-outline"
              title="Edit Profile"
              subtitle="Update your information"
              onPress={() => Alert.alert("Coming Soon", "Profile editing will be available soon")}
            />
            <MenuItem
              icon="shield-checkmark-outline"
              title="Privacy & Security"
              subtitle="Password, biometric login"
              onPress={() => Alert.alert("Coming Soon", "Security settings will be available soon")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Preferences</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <MenuItem
              icon="notifications-outline"
              title="Notifications"
              subtitle="Manage notification settings"
              onPress={() => Alert.alert("Coming Soon", "Notification settings will be available soon")}
            />
            <MenuItem
              icon="language-outline"
              title="Language"
              subtitle="English"
              onPress={() => Alert.alert("Coming Soon", "Language settings will be available soon")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Support</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <MenuItem
              icon="help-circle-outline"
              title="Help Center"
              subtitle="FAQs and support"
              onPress={() => Alert.alert("Support", "Contact us at support@expensetracker.com")}
            />
            <MenuItem
              icon="mail-outline"
              title="Contact Us"
              subtitle="support@expensetracker.com"
              onPress={() => Alert.alert("Contact", "support@expensetracker.com")}
            />
          </View>
        </View>

        <View style={styles.logoutSection}>
          <CustomButton
            label="Logout"
            onPress={handleLogout}
            style={{ backgroundColor: theme.danger, width: width * 0.8 }}
            textStyle={{ color: "#fff" }}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>Expense Tracker v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginHorizontal: 40,
    marginTop: 5,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 30,
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4f46e5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  avatarText: {
    color: "white",
    fontSize: 28,
    fontWeight: "bold",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2b2f3a",
    marginBottom: 5,
  },
  profileEmail: {
    fontSize: 14,
    color: "#6b7280",
  },
  streakCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
    marginTop: 15,
    padding: 16,
    borderRadius: 14,
    elevation: 2,
  },
  streakValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
  streakLabel: {
    fontSize: 13,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
  },
  statCard: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2b2f3a",
    marginTop: 5,
  },
  statLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6b7280",
    textTransform: "uppercase",
    marginHorizontal: 15,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 15,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#e0e7ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  destructiveIcon: {
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2b2f3a",
  },
  menuItemSubtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  destructiveText: {
    color: "#dc2626",
  },
  logoutSection: {
    alignItems: "center",
    paddingVertical: 30,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: "#6b7280",
  },
});
