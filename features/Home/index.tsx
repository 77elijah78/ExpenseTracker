import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import RenderLegendComponent from "@/components/RenderLegendComponent";
import React, { useEffect, useState, useMemo } from "react";
import { StyleSheet, Text, useWindowDimensions, View, TouchableOpacity } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAllExpensesQuery } from "@/database/queries";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

type PeriodType = "week" | "month" | "year";

export default function HomeScreen() {
  const { height, width } = useWindowDimensions();
  const theme = useAppTheme();
  const { userId } = useAuth();
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>("month");
  const [expenses, setExpenses] = useState<any[]>([]);

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    loadStats();
  }, [selectedPeriod]);

  const loadStats = async () => {
    try {
      const data = await getAllExpensesQuery(userId);
      setExpenses(data);
      const filtered = filterByPeriod(data, selectedPeriod);
      const total = filtered.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);
      setTotalExpenses(total);
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterByPeriod = (data: any[], period: PeriodType) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return data.filter((exp) => {
      const expDate = new Date(exp.date);
      if (period === "week") {
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        return expDate >= weekAgo;
      } else if (period === "month") {
        return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
      } else if (period === "year") {
        return expDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  const categoryBreakdown = useMemo(() => {
    const filtered = filterByPeriod(expenses, selectedPeriod);
    const categoryMap = new Map<string, number>();
    
    filtered.forEach((exp) => {
      const cat = exp.category || "Uncategorized";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + (exp.amount || 0));
    });

    const total = filtered.reduce((sum, exp) => sum + (exp.amount || 0), 0);
    const colors = ["#009FFF", "#93FCF8", "#BDB2FA", "#FFA5BA", "#FFD93D", "#6BCB77", "#FF6B6B", "#4ECDC4"];
    
    return Array.from(categoryMap.entries()).map(([category, amount], index) => ({
      value: total > 0 ? Math.round((amount / total) * 100) : 0,
      amount,
      category,
      color: colors[index % colors.length],
      gradientCenterColor: colors[(index + 1) % colors.length],
    }));
  }, [expenses, selectedPeriod]);

  const pieData = categoryBreakdown.length > 0 ? categoryBreakdown : [
    { value: 100, amount: 0, category: "No Data", color: "#ccc", gradientCenterColor: "#ddd" }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getTopCategory = () => {
    if (categoryBreakdown.length === 0) return "N/A";
    return categoryBreakdown.reduce((max, cat) => cat.amount > max.amount ? cat : max, categoryBreakdown[0]).category;
  };

  const PeriodButton = ({ label, period }: { label: string; period: PeriodType }) => (
    <TouchableOpacity
      style={[
        styles.periodButton,
        { backgroundColor: theme.chipBackground },
        selectedPeriod === period && styles.activePeriodButton,
        selectedPeriod === period && { backgroundColor: theme.primary },
      ]}
      onPress={() => setSelectedPeriod(period)}
    >
      <Ionicons
        name={
          period === "week" ? "calendar-outline" :
          period === "month" ? "calendar" : "calendar-sharp"
        }
        size={16}
        color={selectedPeriod === period ? "#fff" : theme.textMuted}
      />
      <Text
        style={[
          styles.periodButtonText,
          { color: theme.textMuted },
          selectedPeriod === period && styles.activePeriodText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            marginHorizontal: 40,
            marginTop: 5,
            color: theme.text,
          }}
        >
          Home
        </Text>
      </View>

      <View style={[styles.periodSelector, { backgroundColor: theme.header, borderBottomColor: theme.border }]}>
        <PeriodButton label="Week" period="week" />
        <PeriodButton label="Month" period="month" />
        <PeriodButton label="Year" period="year" />
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.totalCard, { backgroundColor: theme.surface }]}>
          <Text style={[styles.totalLabel, { color: theme.textMuted }]}>Total Expenses ({selectedPeriod})</Text>
          <Text style={[styles.totalAmount, { color: theme.text }]}>
            {loading ? "..." : formatCurrency(totalExpenses)}
          </Text>
          <Text style={[styles.topCategoryLabel, { color: theme.primary }]}>
            Top Category: {getTopCategory()}
          </Text>
        </View>

        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 15,
              marginVertical: 15,
            }}
          >
            <PieChart
              data={pieData}
              donut
              showGradient
              sectionAutoFocus
              radius={90}
              innerRadius={60}
              innerCircleColor={theme.surface}
              centerLabelComponent={() => {
                return (
                  <View
                    style={{ justifyContent: "center", alignItems: "center" }}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        color: theme.text,
                        fontWeight: "bold",
                      }}
                    >
                      {loading ? "..." : formatCurrency(totalExpenses)}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.textMuted }}>
                      {selectedPeriod}
                    </Text>
                  </View>
                );
              }}
            />
          </View>
          {RenderLegendComponent({ data: categoryBreakdown })}
        </View>
      </View>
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
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statsContainer: {
    flex: 1,
    paddingVertical: 20,
  },
  totalCard: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 15,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    color: "#888",
    marginBottom: 5,
  },
  totalAmount: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  topCategoryLabel: {
    fontSize: 12,
    color: "#4f46e5",
    marginTop: 5,
    fontWeight: "500",
  },
  periodSelector: {
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  periodButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 5,
  },
  activePeriodButton: {
    backgroundColor: "#4f46e5",
  },
  periodButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
    marginLeft: 5,
  },
  activePeriodText: {
    color: "#fff",
  },
});
