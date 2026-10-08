import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import { getAllExpensesQuery } from "@/database/queries";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

const MonthlyWrap = () => {
  const { height, width } = useWindowDimensions();
  const { userId } = useAuth();
  const theme = useAppTheme();
  const [total, setTotal] = useState(0);
  const [prevTotal, setPrevTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [topCategory, setTopCategory] = useState("—");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const data = (await getAllExpensesQuery(userId)) as any[];
      const now = new Date();
      const thisMonth = data.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      const lastMonth = data.filter((e) => {
        const d = new Date(e.date);
        const lm = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
        const ly = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
        return d.getMonth() === lm && d.getFullYear() === ly;
      });

      const sum = thisMonth.reduce((s, e) => s + (e.amount || 0), 0);
      const prev = lastMonth.reduce((s, e) => s + (e.amount || 0), 0);
      setTotal(sum);
      setPrevTotal(prev);
      setCount(thisMonth.length);

      const byCat: Record<string, number> = {};
      thisMonth.forEach((e) => {
        const c = e.category_name || e.category || "Uncategorized";
        byCat[c] = (byCat[c] || 0) + (e.amount || 0);
      });
      const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
      setTopCategory(top ? top[0] : "—");
    } catch {
      // ignore
    }
  };

  const delta = total - prevTotal;
  const deltaPct = prevTotal > 0 ? Math.round((delta / prevTotal) * 100) : 0;
  const fmt = (n: number, currency: string = "USD") =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Monthly Wrap</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.heroCard, { backgroundColor: theme.primary }]}>
          <Text style={styles.heroLabel}>This month you spent</Text>
          <Text style={styles.heroAmount}>{fmt(total)}</Text>
          <Text style={styles.heroSub}>
            {count} {count === 1 ? "expense" : "expenses"} logged
          </Text>
        </View>

        <View style={[styles.row, { backgroundColor: theme.surface }]}>
          <View style={styles.rowItem}>
            <Ionicons name={delta > 0 ? "trending-up" : "trending-down"} size={22} color={delta > 0 ? "#dc2626" : "#16a34a"} />
            <Text style={[styles.rowLabel, { color: theme.textMuted }]}>vs last month</Text>
            <Text style={[styles.rowValue, { color: delta > 0 ? "#dc2626" : "#16a34a" }]}>
              {deltaPct > 0 ? "+" : ""}{deltaPct}%
            </Text>
          </View>
          <View style={[styles.rowItem, { borderLeftWidth: 1, borderLeftColor: theme.border }]}>
            <Ionicons name="pricetag-outline" size={22} color={theme.primary} />
            <Text style={[styles.rowLabel, { color: theme.textMuted }]}>Top category</Text>
            <Text style={[styles.rowValue, { color: theme.text }]}>{topCategory}</Text>
          </View>
        </View>

        <View style={[styles.tipCard, { backgroundColor: theme.surface }]}>
          <Ionicons name="bulb-outline" size={20} color="#f59e0b" />
          <Text style={[styles.tipText, { color: theme.text }]}>
            {delta > 0
              ? `You spent ${fmt(delta)} more than last month. Consider trimming ${topCategory}.`
              : delta < 0
              ? `Nice! You spent ${fmt(Math.abs(delta))} less than last month.`
              : "Your spending matched last month."}
          </Text>
        </View>
      </ScrollView>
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
  content: { padding: 15 },
  heroCard: { borderRadius: 18, padding: 28, alignItems: "center" },
  heroLabel: { color: "rgba(255,255,255,0.85)", fontSize: 15 },
  heroAmount: { color: "#fff", fontSize: 38, fontWeight: "bold", marginVertical: 8 },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 13 },
  row: {
    flexDirection: "row",
    marginTop: 15,
    borderRadius: 14,
    padding: 18,
    elevation: 2,
  },
  rowItem: { flex: 1, alignItems: "center" },
  rowLabel: { fontSize: 12, marginTop: 6 },
  rowValue: { fontSize: 16, fontWeight: "bold", marginTop: 2 },
  tipCard: {
    flexDirection: "row",
    marginTop: 15,
    borderRadius: 14,
    padding: 18,
    elevation: 2,
  },
  tipText: { flex: 1, marginLeft: 10, fontSize: 14, lineHeight: 20 },
});

export default MonthlyWrap;
