import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import { getRecurringExpensesQuery } from "@/database/queries";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

interface SubItem {
  id: number;
  amount: number;
  description: string;
  category: string;
  currency: string;
  next_due: string | null;
}

const Subscriptions = () => {
  const { height, width } = useWindowDimensions();
  const { user } = useAuth();
  const theme = useAppTheme();
  const [items, setItems] = useState<SubItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const data = (await getRecurringExpensesQuery(user?.id || 1)) as any[];
      const mapped = data.map((e) => ({
        id: e.id,
        amount: e.amount,
        description: e.description,
        category: e.category_name || e.category || "Uncategorized",
        currency: e.currency || "USD",
        next_due: e.next_due,
      }));
      setItems(mapped);
    } catch (error) {
      Alert.alert("Error", "Failed to load subscriptions");
    } finally {
      setLoading(false);
    }
  };

  const monthlyTotal = items.reduce((sum, i) => sum + (i.amount || 0), 0);
  const formatCurrency = (amount: number, currency: string) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Subscriptions</Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: theme.surface }]}>
        <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>Monthly Total</Text>
        <Text style={[styles.summaryAmount, { color: theme.text }]}>
          {loading ? "..." : formatCurrency(monthlyTotal, "USD")}
        </Text>
        <Text style={[styles.summarySub, { color: theme.textMuted }]}>
          Across {items.length} recurring {items.length === 1 ? "item" : "items"}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="repeat-outline" size={64} color={theme.textMuted} />
          <Text style={styles.emptyTitle}>No subscriptions yet</Text>
          <Text style={styles.emptySubtitle}>
            Mark an expense as "Recurring monthly" when adding it to track it here.
          </Text>
        </View>
      ) : (
        items.map((item) => (
          <View key={item.id} style={[styles.subCard, { backgroundColor: theme.surface }]}>
            <View
              style={[styles.dot, { backgroundColor: theme.primary }]}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.subName, { color: theme.text }]}>{item.description}</Text>
              <Text style={[styles.subMeta, { color: theme.textMuted }]}>
                {item.category}
                {item.next_due ? ` · next ${item.next_due}` : ""}
              </Text>
            </View>
            <Text style={[styles.subAmount, { color: theme.text }]}>
              {formatCurrency(item.amount, item.currency)}/mo
            </Text>
          </View>
        ))
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", marginHorizontal: 40, marginTop: 5 },
  summaryCard: {
    margin: 15,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    elevation: 3,
  },
  summaryLabel: { fontSize: 14 },
  summaryAmount: { fontSize: 30, fontWeight: "bold", marginVertical: 5 },
  summarySub: { fontSize: 13 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40, marginTop: 60 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: "#888", textAlign: "center", marginTop: 8 },
  subCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
    marginBottom: 12,
    padding: 15,
    borderRadius: 12,
    elevation: 2,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  subName: { fontSize: 16, fontWeight: "600" },
  subMeta: { fontSize: 13, marginTop: 2 },
  subAmount: { fontSize: 16, fontWeight: "bold" },
});

export default Subscriptions;

