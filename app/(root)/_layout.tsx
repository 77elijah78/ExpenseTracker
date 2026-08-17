import CustomDrawer from "@/components/CustomDrawer";
import { Drawer } from "expo-router/drawer";


export default function RootLayout() {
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
            <Drawer.Screen name="Settings" options={{drawerLabel: "Settings"}}/>
        </Drawer>


    )
}