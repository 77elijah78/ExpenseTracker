import AmountInputField from "@/components/AmountInputField";
import CustomButton from "@/components/CustomButton";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import DateInputField from "@/components/DateInputField";
import DescriptionInputField from "@/components/DescriptionInputField";
import { icons } from "@/constants";
import { addExpenseQuery, addCategoryQuery, getCategoriesQuery, getBudgetQuery, getMerchantSuggestionsQuery } from "@/database/queries";
import { checkBudgetAlerts } from "@/utils/notifications";
import { recordActivity } from "@/utils/streak";
import { CategoryType, ExpenseType } from "@/types";
import React, { useState, useEffect } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  ScrollView,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

const AddExpense = () => {
  const { height, width } = useWindowDimensions();
  const theme = useAppTheme();
  const { userId } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [merchantSuggestions, setMerchantSuggestions] = useState<string[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);

  useEffect(() => {
    loadCategories();
    loadMerchants();
  }, []);

  const loadMerchants = async () => {
    try {
      const list = await getMerchantSuggestionsQuery(userId);
      setMerchantSuggestions(list);
    } catch {
      // suggestions optional
    }
  };

  const defaultCategories: CategoryType[] = [
    { title: "Travel", icon: icons.travelICon, color: "#FF6B6B" },
    { title: "Food", icon: icons.foodICon, color: "#4ECDC4" },
    { title: "Car", icon: icons.carIcon, color: "#45B7D1" },
    { title: "Work", icon: icons.jobIcon, color: "#96CEB4" },
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await getCategoriesQuery(userId);
      if (cats && cats.length > 0) {
        const mapped = cats.map((c: any) => ({ title: c.name, icon: c.icon, color: "#888" }));
        setCategories(mapped);
        const defaultCat = mapped.find((c) => c.title === "Food") || mapped[0];
        if (defaultCat) {
          setSelectedCategory(defaultCat.title);
        }
      } else {
        setCategories(defaultCategories);
        setSelectedCategory(defaultCategories[0].title);
      }
    } catch (error) {
      setCategories(defaultCategories);
      setSelectedCategory(defaultCategories[0].title);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert("Error", "Please enter a category name");
      return;
    }

    try {
      await addCategoryQuery(newCategoryName.trim(), "custom", userId);
      setCategories([...categories, { title: newCategoryName.trim(), icon: icons.addIcon, color: "#888" }]);
      setNewCategoryName("");
      setShowAddCategoryModal(false);
      Alert.alert("Success", "Category added successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to add category");
    }
  };

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setDate("");
    setSelectedCategory("");
    setCurrency("USD");
    setIsRecurring(false);
  };

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Error", "Please enter a description");
      return;
    }
    if (!date) {
      Alert.alert("Error", "Please select a date");
      return;
    }

    setIsSubmitting(true);
    try {
      const expense: ExpenseType = {
        amount: parseFloat(amount),
        description: description.trim(),
        date: date,
        category: selectedCategory,
        currency: currency,
      };

      await addExpenseQuery(
        expense.amount,
        expense.description,
        expense.date,
        undefined,
        expense.currency,
        userId,
        isRecurring,
        isRecurring ? "monthly" : null
      );

      await recordActivity(userId);

      const budget = await getBudgetQuery(userId);
      if (budget) {
        const allExpenses = await (await import("@/database/queries")).getAllExpensesQuery(userId);
        const totalSpent = allExpenses.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);
        await checkBudgetAlerts(totalSpent, budget.amount);
      }
      
      Alert.alert("Success", "Expense saved successfully!", [
        { text: "OK", onPress: resetForm }
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to save expense. Please try again.");
      console.error("Add expense error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.mainContainer, { height, width, backgroundColor: theme.background }]}>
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
          Add Expense
        </Text>
      </View>

      {isSubmitting && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      )}

      <View
        style={{
          paddingHorizontal: 15,
          paddingTop: 10,
          paddingBottom: 10,
          height: height * 0.20,
        }}
      >
        <FlatList
          data={[...categories, { title: "Add New", icon: null, color: "#4f46e5" }]}
          horizontal={true}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => item.title + index}
          renderItem={({ item, index }) => {
            const isLast = index === categories.length;
            const isSelected = item.title === selectedCategory;
            if (isLast) {
              return (
                <TouchableOpacity
                  onPress={() => setShowAddCategoryModal(true)}
                  style={[
                    styles.categoryItem,
                    { width: width * 0.3, height: height * 0.13, borderStyle: "dashed", borderWidth: 2, borderColor: theme.primary },
                  ]}
                >
                  <Ionicons name="add" size={30} color={theme.primary} />
                  <Text style={{ fontSize: 14, fontWeight: "600", color: theme.primary, marginTop: 5 }}>
                    Add Category
                  </Text>
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item.title)}
                style={[
                  styles.categoryItem,
                  { width: width * 0.3, height: height * 0.13, backgroundColor: theme.surface },
                  isSelected
                    ? [styles.selectedCategoryItem, { width: width * 0.33, height: height * 0.13, backgroundColor: theme.primary }]
                    : null,
                ]}
              >
                {item.icon ? (
                  <Image source={item.icon} style={{ width: 40, height: 40, marginBottom: 10 }} />
                ) : (
                  <View style={{ width: 40, height: 40, marginBottom: 10, borderRadius: 20, backgroundColor: theme.chipBackground, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ fontSize: 20, color: theme.textMuted }}>{item.title[0]}</Text>
                  </View>
                )}
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: isSelected ? "#fff" : theme.text,
                  }}
                >
                  {item.title}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <View style={styles.formContainer}>
        <Text style={[styles.formLabel, { color: theme.text }]}>Amount</Text>
        <AmountInputField
          value={amount}
          onAmountChange={setAmount}
          currency={currency}
          onCurrencyChange={setCurrency}
        />

        <Text style={[styles.formLabel, { color: theme.text }]}>Date</Text>
        <DateInputField
          value={date}
          onDateChange={setDate}
        />

        <Text style={[styles.formLabel, { color: theme.text }]}>Description</Text>
        <DescriptionInputField
          value={description}
          onDescriptionChange={setDescription}
        />
        {merchantSuggestions.length > 0 && (
          <View style={styles.suggestionRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {merchantSuggestions.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.suggestionChip, { backgroundColor: theme.chipBackground }]}
                  onPress={() => setDescription(s)}
                >
                  <Text style={[styles.suggestionChipText, { color: theme.primary }]} numberOfLines={1}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.recurringRow}>
          <Text style={[styles.formLabel, { color: theme.text, marginBottom: 0 }]}>Recurring monthly</Text>
          <Switch
            value={isRecurring}
            onValueChange={setIsRecurring}
            trackColor={{ false: theme.border, true: theme.primary }}
          />
        </View>
      </View>

        <View
          style={{
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 15,
            flexDirection: "row",
            marginTop: 10,
          }}
        >
          <CustomButton
            style={{
              backgroundColor: theme.primary,
              width: width * 0.43,
            }}
            textStyle={{ fontSize: 20, color: "#fff" }}
            label={"Save"}
            onPress={handleSave}
            disabled={isSubmitting}
          />
          <CustomButton
            style={{
              backgroundColor: theme.surface,
              width: width * 0.43,
              borderColor: theme.danger,
              borderWidth: 1,
            }}
            textStyle={{ fontSize: 20, color: theme.danger }}
            label={"Reset"}
            onPress={resetForm}
            disabled={isSubmitting}
          />
        </View>

      <Modal
        visible={showAddCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add New Category</Text>
            <TextInput
              style={[styles.modalInput, { borderColor: theme.inputBorder, color: theme.text }]}
              placeholder="Category name"
              placeholderTextColor={theme.textMuted}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.chipBackground }]}
                onPress={() => {
                  setShowAddCategoryModal(false);
                  setNewCategoryName("");
                }}
              >
                <Text style={[styles.modalButtonText, { color: theme.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
                onPress={handleAddCategory}
              >
                <Text style={[styles.modalButtonText, { color: "#fff" }]}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    backgroundColor: "#F4F6FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  categoryItem: {
    elevation: 5,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
    marginHorizontal: 8,
  },
  selectedCategoryItem: {
    backgroundColor: "#2b9efcff",
    marginTop: 15,
  },
  formContainer: {
    paddingHorizontal: 15,
    marginTop: 10,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2b2f3a",
    marginBottom: 5,
    marginLeft: 15,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 1000,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    width: "85%",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#D5DEEC",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  suggestionRow: {
    marginTop: 10,
  },
  suggestionChip: {
    backgroundColor: "#EEF1FF",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    maxWidth: 160,
  },
  suggestionChipText: {
    fontSize: 13,
    color: "#4f46e5",
  },
  recurringRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginHorizontal: 15,
  },
});

export default AddExpense;
