import { icons } from "@/constants";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { useAppTheme } from "@/theme/useAppTheme";


interface AmountInputFieldProps {
  value?: string;
  onAmountChange?: (value: string) => void;
  currency?: string;
  onCurrencyChange?: (value: string) => void;
}

const AmountInputField = ({
  value = "",
  onAmountChange,
  currency = "USD",
  onCurrencyChange,
}: AmountInputFieldProps) => {
  const { height, width } = useWindowDimensions();
  const theme = useAppTheme();

  const [selectedValue, setSelectedValue] = useState<string>(currency);

  const currencyData = [
    { label: "USD", value: "USD" },
    { label: "EUR", value: "EUR" },
    { label: "GBP", value: "GBP" },
    { label: "INR", value: "INR" },
    { label: "JPY", value: "JPY" },
    { label: "AUD", value: "AUD" },
    { label: "CAD", value: "CAD" },
    { label: "CHF", value: "CHF" },
    { label: "CNY", value: "CNY" },
    { label: "SGD", value: "SGD" },
    { label: "HKD", value: "HKD" },
    { label: "NZD", value: "NZD" },
    { label: "ZAR", value: "ZAR" },
    { label: "BRL", value: "BRL" },
    { label: "RUB", value: "RUB" },
    { label: "KRW", value: "KRW" },
    { label: "MXN", value: "MXN" },
    { label: "AED", value: "AED" },
    { label: "SAR", value: "SAR" },
    { label: "TRY", value: "TRY" },
    { label: "THB", value: "THB" },
    { label: "IDR", value: "IDR" },
    { label: "MYR", value: "MYR" },
    { label: "PHP", value: "PHP" },
    { label: "PKR", value: "PKR" },
    { label: "BDT", value: "BDT" },
    { label: "LKR", value: "LKR" },
    { label: "NGN", value: "NGN" },
    { label: "EGP", value: "EGP" },
  ];

  const handleCurrencyChange = (item: { label: string; value: string }) => {
    setSelectedValue(item.value);
    onCurrencyChange?.(item.value);
  };

  return (
    <View
      style={[
        styles.inputContainer,
        { height: height * 0.08, width: width - 30, backgroundColor: theme.inputBackground, borderColor: theme.inputBorder },
      ]}
    >
      <Image source={icons.dollarIcon} style={styles.icon} />

      <TextInput
        placeholder="Enter amount"
        placeholderTextColor={theme.textMuted}
        keyboardType="numeric"
        style={[styles.input, { color: theme.text }]}
        value={value}
        onChangeText={onAmountChange}
      />

      <Dropdown
        style={styles.dropdown}
        containerStyle={{
          backgroundColor: theme.inputBackground,
          width: 80,
          borderRadius: 15,
        }}
        itemTextStyle={{ color: theme.text }}
        selectedTextStyle={{ color: theme.text }}
        data={currencyData}
        labelField="label"
        valueField="value"
        autoScroll={false}
        value={selectedValue}
        onChange={handleCurrencyChange}
        placeholder={selectedValue}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginHorizontal: 15,
    borderRadius: 45,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#e4f1ffff",
  },

  icon: {
    width: 25,
    height: 25,
  },
  input: {
    fontSize: 18,
    paddingHorizontal: 5,
    flex: 1,
  },
  dropdown: {
    width: 60,
  },
});

export default AmountInputField;

