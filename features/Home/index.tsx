import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import renderLegendComponent from "@/components/RenderLegendComponent";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAllExpensesQuery } from "@/database/queries";

export default function HomeScreen() {
  const { height, width } = useWindowDimensions();
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const expenses = await getAllExpensesQuery(1);
      const total = expenses.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);
      setTotalExpenses(total);
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const pieData = [
    {
      value: 35,
      color: "#009FFF",
      gradientCenterColor: "#006DFF",
      focused: true,
    },
    { value: 30, color: "#93FCF8", gradientCenterColor: "#3BE9DE" },
    { value: 25, color: "#BDB2FA", gradientCenterColor: "#8F80F3" },
    { value: 10, color: "#FFA5BA", gradientCenterColor: "#FF7F97" },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { height: height * 0.09 }]}>
        <CustomDrawerToggle />
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            marginHorizontal: 40,
            marginTop: 5,
          }}
        >
          Home
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Expenses</Text>
          <Text style={styles.totalAmount}>
            {loading ? "..." : formatCurrency(totalExpenses)}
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
              innerCircleColor="#232B5D"
              centerLabelComponent={() => {
                return (
                  <View
                    style={{ justifyContent: "center", alignItems: "center" }}
                  >
                    <Text
                      style={{
                        fontSize: 22,
                        color: "white",
                        fontWeight: "bold",
                      }}
                    >
                      {loading ? "..." : `${Math.min(100, Math.round((totalExpenses / 10000) * 100))}%`}
                    </Text>
                    <Text style={{ fontSize: 14, color: "white" }}>
                      {totalExpenses > 5000 ? "High" : totalExpenses > 1000 ? "Medium" : "Low"}
                    </Text>
                  </View>
                );
              }}
            />
          </View>
          {renderLegendComponent()}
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
});
