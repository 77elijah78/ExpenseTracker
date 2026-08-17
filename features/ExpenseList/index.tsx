import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAllExpensesQuery, deleteExpenseQuery } from "@/database/queries";
import { ExpenseType } from "@/types";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import CustomButton from "@/components/CustomButton";

const ExpenseList = () => {
  const { height, width } = useWindowDimensions();
  const [expenses, setExpenses] = useState<ExpenseType[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<ExpenseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "today" | "week" | "month">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [categories, setCategories] = useState<string[]>([]);

  const loadExpenses = async () => {
    try {
      const data = await getAllExpensesQuery(1) as ExpenseType[];
      const sorted = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setExpenses(sorted);
      const uniqueCategories = [...new Set(sorted.map(exp => exp.category).filter(Boolean))] as string[];
      setCategories(uniqueCategories);
      applyFilters(sorted, searchQuery, selectedFilter, selectedCategory);
    } catch (error) {
      console.error("Error loading expenses:", error);
      Alert.alert("Error", "Failed to load expenses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = useCallback((data: ExpenseType[], query: string, filter: string, category: string) => {
    let filtered = [...data];

    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        (exp) =>
          exp.description?.toLowerCase().includes(lowerQuery) ||
          exp.category?.toLowerCase().includes(lowerQuery)
      );
    }

    if (filter !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter((exp) => {
        const expDate = new Date(exp.date);
        if (filter === "today") {
          return expDate >= today;
        } else if (filter === "week") {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          return expDate >= weekAgo;
        } else if (filter === "month") {
          return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    if (category !== "all") {
      filtered = filtered.filter((exp) => exp.category === category);
    }

    setFilteredExpenses(filtered);
  }, []);

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    applyFilters(expenses, searchQuery, selectedFilter, selectedCategory);
  }, [searchQuery, selectedFilter, selectedCategory, expenses, applyFilters]);

  const handleDelete = (id: number | undefined) => {
    if (!id) return;
    Alert.alert("Delete Expense", "Are you sure you want to delete this expense?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteExpenseQuery(id);
            setExpenses((prev) => prev.filter((exp) => exp.id !== id));
            Alert.alert("Success", "Expense deleted successfully");
          } catch (error) {
            Alert.alert("Error", "Failed to delete expense");
          }
        },
      },
    ]);
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getCategoryColor = (category?: string) => {
    const colors: Record<string, string> = {
      Travel: "#FF6B6B",
      Food: "#4ECDC4",
      Car: "#45B7D1",
      Work: "#96CEB4",
    };
    return colors[category || ""] || "#888";
  };

  const renderExpenseItem = ({ item }: { item: ExpenseType }) => (
    <View style={styles.expenseCard}>
      <View style={styles.expenseHeader}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: getCategoryColor(item.category) + "20" },
          ]}
        >
          <View
            style={[
              styles.categoryDot,
              { backgroundColor: getCategoryColor(item.category) },
            ]}
          />
          <Text style={[styles.categoryText, { color: getCategoryColor(item.category) }]}>
            {item.category || "Uncategorized"}
          </Text>
        </View>
        <Text style={styles.expenseDate}>{formatDate(item.date)}</Text>
      </View>

      <View style={styles.expenseBody}>
        <View style={{ flex: 1 }}>
          <Text style={styles.expenseDescription} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
        <Text style={styles.expenseAmount}>
          {formatCurrency(item.amount, item.currency)}
        </Text>
      </View>

      <View style={styles.expenseFooter}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => Alert.alert("Info", "Edit feature coming soon!")}
        >
          <Ionicons name="pencil-outline" size={18} color="#4f46e5" />
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={18} color="#dc2626" />
          <Text style={[styles.actionButtonText, { color: "#dc2626" }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="receipt-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>No expenses yet</Text>
      <Text style={styles.emptySubtitle}>
        Start tracking your expenses by adding your first entry
      </Text>
      <CustomButton
        label="Add Expense"
        onPress={() => {}}
        style={{ backgroundColor: "#4f46e5", marginTop: 20 }}
      />
    </View>
  );

  const FilterButton = ({ label, value }: { label: string; value: string }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        selectedFilter === value && styles.activeFilterButton,
      ]}
      onPress={() => setSelectedFilter(value as any)}
    >
      <Text
        style={[
          styles.filterButtonText,
          selectedFilter === value && styles.activeFilterText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { height: height * 0.09 }]}>
        <CustomDrawerToggle />
        <Text style={styles.headerTitle}>Expenses</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search expenses..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterContainer}>
        <FilterButton label="All" value="all" />
        <FilterButton label="Today" value="today" />
        <FilterButton label="Week" value="week" />
        <FilterButton label="Month" value="month" />
      </View>

      {categories.length > 0 && (
        <View style={styles.categoryFilterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[
                styles.categoryFilterChip,
                selectedCategory === "all" && styles.activeCategoryFilterChip,
              ]}
              onPress={() => setSelectedCategory("all")}
            >
              <Text
                style={[
                  styles.categoryFilterText,
                  selectedCategory === "all" && styles.activeCategoryFilterText,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryFilterChip,
                  selectedCategory === cat && styles.activeCategoryFilterChip,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryFilterText,
                    selectedCategory === cat && styles.activeCategoryFilterText,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading expenses...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={loadExpenses} />
          }
          ListEmptyComponent={renderEmptyState}
        />
      )}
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
  searchContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 10,
  },
  activeFilterButton: {
    backgroundColor: "#4f46e5",
  },
  filterButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeFilterText: {
    color: "#fff",
  },
  listContent: {
    padding: 15,
    flexGrow: 1,
  },
  expenseCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  expenseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  expenseDate: {
    fontSize: 12,
    color: "#888",
  },
  expenseBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  expenseDescription: {
    fontSize: 16,
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  expenseFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 10,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  actionButtonText: {
    fontSize: 14,
    marginLeft: 4,
    color: "#4f46e5",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    marginTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#888",
  },
  categoryFilterContainer: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  categoryFilterChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 10,
  },
  activeCategoryFilterChip: {
    backgroundColor: "#4f46e5",
  },
  categoryFilterText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeCategoryFilterText: {
    color: "#fff",
  },
});

export default ExpenseList;
