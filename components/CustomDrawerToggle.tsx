import React from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {DrawerNavigationProp} from '@react-navigation/drawer';
import Svg, {Path} from 'react-native-svg';
import { useAppTheme } from '@/theme/useAppTheme';


type RootDrawerParamList = {
    Home: undefined;
    AddExpense: undefined;
    ExpenseList: undefined;
    Profile: undefined;
    Subscriptions: undefined;
    SavingsGoals: undefined;
    MonthlyWrap: undefined;
    Settings: undefined;
};


const CustomDrawerToggle = () => {
    const navigation = useNavigation<DrawerNavigationProp<RootDrawerParamList>>();
    const theme = useAppTheme();

    return (
        <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.toggleDrawer()}
        >
            <Svg width={32} height={32} viewBox="0 0 20 22">
                <Path d="M3 8h16M3 14h10M3 20h16" stroke={theme.text} strokeWidth={2} strokeLinecap="round"/>
            </Svg>

        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: 'transparent',
        width: '10%',
    },
});

export default CustomDrawerToggle;