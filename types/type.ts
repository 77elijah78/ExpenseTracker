import { ImageSourcePropType, TextStyle, ViewStyle } from "react-native";

export interface InputFieldProps {
    label: string;
    placeholder: string;
    onChangeText: (value: string) => void;
    icon?: ImageSourcePropType;
}

export interface CustomButtonProps {
    label: string;
    onPress: () => void;
    style?: ViewStyle;
    icon?: ImageSourcePropType;
    textStyle?: TextStyle;
    disabled?: boolean;
}

export interface CategoryType {
    title: string;
    icon: any;
    color: string;
}

export interface ExpenseType {
    id?: number;
    amount: number;
    description: string;
    date: string;
    category?: string;
    currency?: string;
}

export interface UserType {
    id?: number;
    name: string;
    email: string;
    password: string;
}

export interface RootDrawerParamList {
    Home: undefined;
    AddExpense: undefined;
    ExpenseList: undefined;
    Profile: undefined;
    Subscriptions: undefined;
    SavingsGoals: undefined;
    MonthlyWrap: undefined;
    Settings: undefined;
    [key: string]: undefined | object;
}