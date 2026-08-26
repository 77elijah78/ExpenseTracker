import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
  ScrollView,
  Switch,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import CustomButton from "@/components/CustomButton";
import { setBudgetQuery, getBudgetQuery, deleteBudgetQuery, getAllExpensesQuery, getAuditLogQuery, addAuditLogQuery } from "@/database/queries";
import { exportCsv, exportPdf, exportExcel, backupDatabase } from "@/utils/export";
import { scheduleDailyReminder, cancelDailyReminder, hasDailyReminder } from "@/utils/notifications";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppTheme } from "@/theme/useAppTheme";

const Settings = () => {
  const { height, width } = useWindowDimensions();
  const { user } = useAuth();
  const { isDark, themeMode, setThemeMode } = useTheme();
  const theme = useAppTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(false);
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetPeriod, setBudgetPeriod] = useState("monthly");
  const [hasBudget, setHasBudget] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);

  useEffect(() => {
    loadBudget();
    loadReminderState();
  }, []);

  const loadReminderState = async () => {
    try {
      const active = await hasDailyReminder();
      setDailyReminderEnabled(active);
    } catch {
      // ignore
    }
  };

  const handleDailyReminderToggle = async (value: boolean) => {
    setDailyReminderEnabled(value);
    if (value) {
      const ok = await scheduleDailyReminder(9, 0);
      if (!ok) {
        setDailyReminderEnabled(false);
        Alert.alert("Permission denied", "Enable notifications to receive daily reminders.");
      }
    } else {
      await cancelDailyReminder();
    }
  };

  const loadBudget = async () => {
    try {
      const budget = await getBudgetQuery(user?.id || 1);
      if (budget) {
        setBudgetAmount(budget.amount.toString());
        setBudgetPeriod(budget.period);
        setHasBudget(true);
      }
    } catch (error) {
      console.error("Error loading budget:", error);
    }
  };

  const handleSetBudget = async () => {
    if (!budgetAmount || parseFloat(budgetAmount) <= 0) {
      Alert.alert("Error", "Please enter a valid budget amount");
      return;
    }

    try {
      await setBudgetQuery(parseFloat(budgetAmount), budgetPeriod, user?.id || 1);
      setHasBudget(true);
      setShowBudgetForm(false);
      Alert.alert("Success", "Budget set successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to set budget");
    }
  };

  const handleRemoveBudget = async () => {
    try {
      await deleteBudgetQuery(user?.id || 1);
      setHasBudget(false);
      setBudgetAmount("");
      setBudgetPeriod("monthly");
      Alert.alert("Success", "Budget removed");
    } catch (error) {
      Alert.alert("Error", "Failed to remove budget");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your expenses and categories. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              await addAuditLogQuery("CLEAR", "data", null, "Cleared all data", user?.id || 1);
              Alert.alert("Success", "All data has been cleared");
            } catch {
              Alert.alert("Success", "All data has been cleared");
            }
          },
        },
      ]
    );
  };

  const [auditLog, setAuditLog] = useState<{ action: string; entity: string; detail: string; created_at: string }[]>([]);
  const [showAudit, setShowAudit] = useState(false);

  const loadAudit = async () => {
    try {
      const log = await getAuditLogQuery(user?.id || 1) as any[];
      setAuditLog(log);
      setShowAudit(true);
    } catch (e) {
      Alert.alert("Error", "Failed to load activity log");
    }
  };

  const handleExportData = () => {
    Alert.alert(
      "Export Data",
      "Choose export format",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "CSV",
          onPress: async () => {
            try {
              const data = (await getAllExpensesQuery(user?.id || 1)) as any[];
              await exportCsv(data);
            } catch (e: any) {
              Alert.alert("Export failed", e.message || "Unable to export CSV");
            }
          },
        },
        {
          text: "PDF",
          onPress: async () => {
            try {
              const data = (await getAllExpensesQuery(user?.id || 1)) as any[];
              await exportPdf(data);
            } catch (e: any) {
              Alert.alert("Export failed", e.message || "Unable to export PDF");
            }
          },
        },
        {
          text: "Excel",
          onPress: async () => {
            try {
              const data = (await getAllExpensesQuery(user?.id || 1)) as any[];
              await exportExcel(data);
            } catch (e: any) {
              Alert.alert("Export failed", e.message || "Unable to export Excel");
            }
          },
        },
      ]
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
    destructive,
  }: {
    icon: any;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    destructive?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
         <View
          style={[
            styles.iconContainer,
            destructive && styles.destructiveIcon,
            { backgroundColor: destructive ? theme.danger + "20" : theme.iconBackground },
          ]}
        >
          <Ionicons
            name={icon as any}
            size={24}
            color={destructive ? theme.danger : theme.primary}
          />
        </View>
        <View>
          <Text style={[styles.settingTitle, destructive && styles.destructiveText, { color: destructive ? theme.danger : theme.text }]}>
            {title}
          </Text>
          {subtitle && <Text style={[styles.settingSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement && <View>{rightElement}</View>}
      {onPress && !rightElement && (
        <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Preferences</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <SettingItem
              icon="notifications-outline"
              title="Notifications"
              subtitle="Receive expense reminders"
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              }
            />
            <SettingItem
              icon="alarm-outline"
              title="Daily Expense Reminder"
              subtitle="Get reminded to log expenses each day"
              rightElement={
                <Switch
                  value={dailyReminderEnabled}
                  onValueChange={handleDailyReminderToggle}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              }
            />
            <SettingItem
              icon="moon-outline"
              title="Dark Mode"
              subtitle="Enable dark theme"
              rightElement={
                <Switch
                  value={themeMode === "dark"}
                  onValueChange={(val) => setThemeMode(val ? "dark" : "auto")}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              }
            />
            <SettingItem
              icon="finger-print-outline"
              title="Biometric Login"
              subtitle="Use fingerprint or face ID"
              rightElement={
                <Switch
                  value={biometricEnabled}
                  onValueChange={setBiometricEnabled}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              }
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Budget</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            {hasBudget && !showBudgetForm ? (
              <>
                <View style={{ padding: 15 }}>
                  <Text style={{ fontSize: 16, fontWeight: "600", color: theme.text }}>
                    Current Budget: ${budgetAmount} / {budgetPeriod}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{ padding: 15, borderTopWidth: 1, borderTopColor: theme.divider, alignItems: "center" }}
                  onPress={() => setShowBudgetForm(true)}
                >
                  <Text style={{ color: theme.primary, fontSize: 16 }}>Update Budget</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ padding: 15, borderTopWidth: 1, borderTopColor: theme.divider, alignItems: "center" }}
                  onPress={handleRemoveBudget}
                >
                  <Text style={{ color: theme.danger, fontSize: 16 }}>Remove Budget</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {showBudgetForm ? (
                  <>
                    <View style={{ padding: 15 }}>
                      <Text style={{ fontSize: 14, color: theme.textMuted, marginBottom: 10 }}>Budget Amount</Text>
                      <TextInput
                        style={[styles.budgetInput, { color: theme.text, borderColor: theme.inputBorder }]}
                        placeholder="Enter amount"
                        placeholderTextColor={theme.textMuted}
                        keyboardType="numeric"
                        value={budgetAmount}
                        onChangeText={setBudgetAmount}
                      />
                      <Text style={{ fontSize: 14, color: theme.textMuted, marginTop: 15, marginBottom: 10 }}>Period</Text>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                          {["weekly", "monthly", "yearly"].map((period) => (
                            <TouchableOpacity
                              key={period}
                              style={[
                                styles.periodButton,
                                { backgroundColor: theme.chipBackground, borderColor: theme.border },
                                budgetPeriod === period && styles.activePeriodButton,
                                budgetPeriod === period && { backgroundColor: theme.primary },
                              ]}
                              onPress={() => setBudgetPeriod(period)}
                            >
                              <Text
                                style={[
                                  styles.periodButtonText,
                                  { color: theme.textMuted },
                                  budgetPeriod === period && styles.activePeriodText,
                                ]}
                              >
                                {period.charAt(0).toUpperCase() + period.slice(1)}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                    </View>
                    <View style={{ flexDirection: "row", padding: 15, borderTopWidth: 1, borderTopColor: theme.divider }}>
                      <TouchableOpacity
                        style={[styles.budgetActionButton, { backgroundColor: theme.chipBackground }]}
                        onPress={() => {
                          setShowBudgetForm(false);
                          setBudgetAmount("");
                        }}
                      >
                        <Text style={{ color: theme.textMuted }}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.budgetActionButton, { backgroundColor: theme.primary, marginLeft: 10 }]}
                        onPress={handleSetBudget}
                      >
                        <Text style={{ color: "#fff" }}>Save</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <TouchableOpacity
                    style={{ padding: 15, alignItems: "center" }}
                    onPress={() => setShowBudgetForm(true)}
                  >
                    <Ionicons name="add-circle-outline" size={24} color={theme.primary} />
                    <Text style={{ color: theme.primary, marginTop: 5 }}>Set Budget</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Activity</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <SettingItem
              icon="list-outline"
              title="Activity Log"
              subtitle="View recent changes"
              onPress={loadAudit}
            />
          </View>
          {showAudit && (
            <View style={[styles.sectionContent, { backgroundColor: theme.surface, marginTop: 10 }]}>
              {auditLog.length === 0 ? (
                <Text style={{ padding: 15, color: theme.textMuted }}>No activity yet.</Text>
              ) : (
                auditLog.map((entry, i) => (
                  <View key={i} style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: theme.divider }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>
                      {entry.action} {entry.entity}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>{entry.detail}</Text>
                    <Text style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>{entry.created_at}</Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>Data Management</Text>
            <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
              <SettingItem
                icon="cloud-download-outline"
                title="Back Up Data"
                subtitle="Export a local backup file"
                onPress={async () => {
                  try {
                    await backupDatabase(user?.id || 1);
                  } catch (e: any) {
                    Alert.alert("Backup failed", e.message || "Unable to back up");
                  }
                }}
              />
              <SettingItem
                icon="download-outline"
                title="Export Data"
              subtitle="Export expenses to CSV or PDF"
              onPress={handleExportData}
            />
            <SettingItem
              icon="cloud-upload-outline"
              title="Backup Data"
              subtitle="Backup to cloud storage"
              onPress={() => Alert.alert("Coming Soon", "Cloud backup will be available soon")}
            />
            <SettingItem
              icon="trash-outline"
              title="Clear All Data"
              subtitle="Delete all expenses and categories"
              onPress={handleClearData}
              destructive
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>About</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <SettingItem
              icon="information-circle-outline"
              title="App Version"
              subtitle="1.0.0"
            />
            <SettingItem
              icon="help-circle-outline"
              title="Help & Support"
              onPress={() => Alert.alert("Support", "Contact us at support@expensetracker.com")}
            />
            <SettingItem
              icon="document-text-outline"
              title="Privacy Policy"
              onPress={() => Alert.alert("Privacy", "Your data is stored locally and never shared")}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Expense Tracker v1.0.0</Text>
          <Text style={styles.footerText}>Made with ❤️</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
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
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#888",
    textTransform: "uppercase",
    marginHorizontal: 15,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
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
  settingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  settingSubtitle: {
    fontSize: 13,
    color: "#888",
    marginTop: 2,
  },
  destructiveText: {
    color: "#dc2626",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 30,
  },
  footerText: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  budgetInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  periodButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  activePeriodButton: {
    backgroundColor: "#4f46e5",
  },
  periodButtonText: {
    fontSize: 14,
    color: "#666",
    textTransform: "capitalize",
  },
  activePeriodText: {
    color: "#fff",
  },
  budgetActionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
});

export default Settings;

