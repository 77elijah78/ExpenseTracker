import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { ThemeProvider } from "@/context/ThemeContext";
import CustomButton from "@/components/CustomButton";

const renderWithTheme = (ui: React.ReactElement) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe("CustomButton", () => {
  it("renders label and calls onPress", () => {
    const onPress = jest.fn();
    const { getByText } = renderWithTheme(<CustomButton label="Save" onPress={onPress} />);
    fireEvent.press(getByText("Save"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not call onPress when disabled", () => {
    const onPress = jest.fn();
    const { getByText } = renderWithTheme(<CustomButton label="Save" onPress={onPress} disabled />);
    fireEvent.press(getByText("Save"));
    expect(onPress).not.toHaveBeenCalled();
  });
});
