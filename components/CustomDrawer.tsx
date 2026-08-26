import { icons } from "@/constants";
import { DrawerContentScrollView, DrawerItem } from "@react-navigation/drawer";
import { Image, StyleSheet, View, Text } from "react-native";
import { useAppTheme } from "@/theme/useAppTheme";

type CustomDrawerProps = {
  navigation: any;
  state: any;
};

export default function CustomDrawer(props: CustomDrawerProps) {
  const theme = useAppTheme();
  const currentRoute = props.state?.routeNames?.[props.state?.index];

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={[styles.drawerContainer, { backgroundColor: theme.background }]}>
      <View>
        <View style={[styles.userInfo, { borderBottomColor: theme.divider }]}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={[styles.avatarText, { color: theme.surface }]}>U</Text>
          </View>
          <View>
            <Text style={[styles.userName, { color: theme.text }]}>User</Text>
            <Text style={[styles.userEmail, { color: theme.textMuted }]}>user@example.com</Text>
          </View>
        </View>

        <DrawerItem
          label="Home"
          onPress={() => props.navigation.navigate("Home")}
          style={[
            styles.drawerItem,
            currentRoute === "Home" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.homeIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Add Expense"
          onPress={() => props.navigation.navigate("AddExpense")}
          style={[
            styles.drawerItem,
            currentRoute === "AddExpense" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.addIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Expenses"
          onPress={() => props.navigation.navigate("ExpenseList")}
          style={[
            styles.drawerItem,
            currentRoute === "ExpenseList" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.addIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Profile"
          onPress={() => props.navigation.navigate("Profile")}
          style={[
            styles.drawerItem,
            currentRoute === "Profile" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.profileIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Subscriptions"
          onPress={() => props.navigation.navigate("Subscriptions")}
          style={[
            styles.drawerItem,
            currentRoute === "Subscriptions" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.addIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Savings Goals"
          onPress={() => props.navigation.navigate("SavingsGoals")}
          style={[
            styles.drawerItem,
            currentRoute === "SavingsGoals" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.addIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Monthly Wrap"
          onPress={() => props.navigation.navigate("MonthlyWrap")}
          style={[
            styles.drawerItem,
            currentRoute === "MonthlyWrap" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.addIcon} style={{ width: 24, height: 24 }} />
          )}
        />
        <DrawerItem
          label="Settings"
          onPress={() => props.navigation.navigate("Settings")}
          style={[
            styles.drawerItem,
            currentRoute === "Settings" && [styles.activeDrawerItem, { backgroundColor: theme.iconBackground, borderColor: theme.primary }],
          ]}
          icon={() => (
            <Image source={icons.settingsIcon} style={{ width: 24, height: 24 }} />
          )}
        />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    backgroundColor: "#F0F2F7",
    height: "100%",
    paddingTop: 40,
  },
  drawerItem: {
    backgroundColor: "#F0F2F7",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#F0F2F7",
    marginVertical: 8,
    marginHorizontal: 10,
  },
  activeDrawerItem: {
    backgroundColor: "#e0e7ff",
    borderColor: "#4f46e5",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    marginBottom: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#4f46e5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  avatarText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  userEmail: {
    fontSize: 12,
    color: "#888",
  },
});
