import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationChannelAsync("budget-alerts", {
  name: "Budget Alerts",
  importance: Notifications.AndroidImportance.HIGH,
  vibrationPattern: [0, 250, 250, 250],
  lightColor: "#4f46e5",
}).catch(() => {});

export const requestNotificationPermissions = async () => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("budget-alerts", {
      name: "Budget Alerts",
      importance: Notifications.AndroidImportance.HIGH,
    });
    await Notifications.setNotificationChannelAsync("daily-reminder", {
      name: "Daily Reminder",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return false;
  }

  return true;
};

export const sendBudgetAlert = async (title: string, body: string) => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: null,
  });
};

export const checkBudgetAlerts = async (totalSpent: number, budget: number) => {
  const percentage = (totalSpent / budget) * 100;

  if (percentage >= 100) {
    await sendBudgetAlert(
      "Budget Exceeded",
      `You have exceeded your budget of $${budget}. Total spent: $${totalSpent.toFixed(2)}`
    );
  } else if (percentage >= 90) {
    await sendBudgetAlert(
      "Budget Warning",
      `You are at ${percentage.toFixed(0)}% of your budget. $${(budget - totalSpent).toFixed(2)} remaining.`
    );
  } else if (percentage >= 75) {
    await sendBudgetAlert(
      "Budget Notice",
      `You have used ${percentage.toFixed(0)}% of your budget.`
    );
  }
};

const DAILY_REMINDER_ID = "expense-daily-reminder";

export const scheduleDailyReminder = async (hour: number, minute: number) => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return false;
  }

  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Expense Reminder",
      body: "Don't forget to log your expenses for today.",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === "android" ? "daily-reminder" : undefined,
    },
  });

  return true;
};

export const cancelDailyReminder = async () => {
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});
};

export const hasDailyReminder = async (): Promise<boolean> => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.some((n) => n.identifier === DAILY_REMINDER_ID);
  } catch {
    return false;
  }
};
