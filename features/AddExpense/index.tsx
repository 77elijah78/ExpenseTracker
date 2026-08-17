import AmountInputField from "@/components/AmountInputField";
import CustomButton from "@/components/CustomButton";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import DateInputField from "@/components/DateInputField";
import DescriptionInputField from "@/components/DescriptionInputField";
import { icons } from "@/constants";
import { addExpenseQuery, getCategoriesQuery } from "@/database/queries";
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AddExpense = () => {
  const { height, width } = useWindowDimensions();

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<CategoryType[]>([]);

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
      const cats = await getCategoriesQuery(1);
      if (cats && cats.length > 0) {
        setCategories(cats.map((c: any) => ({ title: c.name, icon: c.icon, color: "#888" })));
      } else {
        setCategories(defaultCategories);
      }
    } catch (error) {
      setCategories(defaultCategories);
    }
  };

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setDate("");
    setSelectedCategory("");
    setCurrency("USD");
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

      await addExpenseQuery(expense.amount, expense.description, expense.date, undefined, expense.currency, 1);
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
    <SafeAreaView style={[styles.mainContainer, { height, width }]}>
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
          Add Expense
        </Text>
      </View>

      {isSubmitting && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4f46e5" />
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
          data={categories}
          horizontal={true}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.title}
          renderItem={({ item }) => {
            const isSelected = item.title === selectedCategory;
            return (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item.title)}
                style={[
                  styles.categoryItem,
                  { width: width * 0.3, height: height * 0.13 },
                  isSelected
                    ? [styles.selectedCategoryItem, { width: width * 0.33, height: height * 0.13 }]
                    : null,
                ]}
              >
                <Image
                  source={item.icon}
                  style={{ width: 40, height: 40, marginBottom: 10 }}
                />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: isSelected ? "#fff" : "#333",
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
        <Text style={styles.formLabel}>Amount</Text>
        <AmountInputField
          value={amount}
          onAmountChange={setAmount}
          currency={currency}
          onCurrencyChange={setCurrency}
        />

        <Text style={styles.formLabel}>Date</Text>
        <DateInputField
          value={date}
          onDateChange={setDate}
        />

        <Text style={styles.formLabel}>Description</Text>
        <DescriptionInputField
          value={description}
          onDescriptionChange={setDescription}
        />
      </View>

      <View
        style={{
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 25,
          flexDirection: "row",
          marginTop: 10,
        }}
      >
        <CustomButton
          style={{
            backgroundColor: "#2b9efcff",
            width: width * 0.4,
          }}
          textStyle={{ fontSize: 20 }}
          label={"Save"}
          onPress={handleSave}
          disabled={isSubmitting}
        />
        <CustomButton
          style={{
            backgroundColor: "white",
            width: width * 0.4,
            borderColor: "#c00202ff",
            borderWidth: 1,
          }}
          textStyle={{ fontSize: 20, color: "#c00202ff" }}
          label={"Reset"}
          onPress={resetForm}
          disabled={isSubmitting}
        />
      </View>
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
    backgroundColor: "#fff",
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
    color: "#333",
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
});

export default AddExpense;
