import CustomDrawer from "@/components/CustomDrawer";
import { Drawer } from "expo-router/drawer";
import { useAuthGuard } from "@/hooks/useAuthGuard";


export default function RootLayout() {
    useAuthGuard();

    return (

        <Drawer drawerContent={(props) =>
            <CustomDrawer {...props} />}
                screenOptions={{
                    headerShown: false,
                    drawerType: "slide",
                    drawerStyle: {
                        width: 300,
                        backgroundColor: "#fff"
                    }
                }}
        >
            <Drawer.Screen name="Home" options={{drawerLabel: "Home"}}/>
            <Drawer.Screen name="AddExpense" options={{drawerLabel: "Add Expense"}}/>
            <Drawer.Screen name="ExpenseList" options={{drawerLabel: "Expenses"}}/>
            <Drawer.Screen name="Profile" options={{drawerLabel: "Profile"}}/>
            <Drawer.Screen name="Subscriptions" options={{drawerLabel: "Subscriptions"}}/>
            <Drawer.Screen name="SavingsGoals" options={{drawerLabel: "Savings Goals"}}/>
            <Drawer.Screen name="MonthlyWrap" options={{drawerLabel: "Monthly Wrap"}}/>
            <Drawer.Screen name="Settings" options={{drawerLabel: "Settings"}}/>
        </Drawer>


    )
}