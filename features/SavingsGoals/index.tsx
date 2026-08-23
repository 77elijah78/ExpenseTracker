import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomDrawerToggle from "@/components/CustomDrawerToggle";
import { Ionicons } from "@expo/vector-icons";
import {
  getSavingsGoalsQuery,
  addSavingsGoalQuery,
  contributeGoalQuery,
  deleteGoalQuery,
} from "@/database/queries";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/theme/useAppTheme";

interface Goal {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
}

const SavingsGoals = () => {
  const { height, width } = useWindowDimensions();
  const { user } = useAuth();
  const theme = useAppTheme();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [contributeId, setContributeId] = useState<number | null>(null);
  const [contributeAmount, setContributeAmount] = useState("");

  const load = async () => {
    try {
      const data = (await getSavingsGoalsQuery(user?.id || 1)) as Goal[];
      setGoals(data);
    } catch {
      Alert.alert("Error", "Failed to load goals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async () => {
    if (!name.trim() || !target || parseFloat(target) <= 0) {
      Alert.alert("Error", "Enter a name and valid target");
      return;
    }
    try {
      await addSavingsGoalQuery(name.trim(), parseFloat(target), user?.id || 1);
      setShowForm(false);
      setName("");
      setTarget("");
      await load();
    } catch {
      Alert.alert("Error", "Failed to add goal");
    }
  };

  const handleContribute = async () => {
    if (!contributeId || !contributeAmount || parseFloat(contributeAmount) <= 0) {
      Alert.alert("Error", "Enter a valid amount");
      return;
    }
    try {
      await contributeGoalQuery(contributeId, parseFloat(contributeAmount));
      setContributeId(null);
      setContributeAmount("");
      await load();
    } catch {
      Alert.alert("Error", "Failed to contribute");
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert("Delete Goal", "Remove this savings goal?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteGoalQuery(id);
          await load();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { height: height * 0.09, backgroundColor: theme.header }]}>
        <CustomDrawerToggle />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Savings Goals</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <View style={styles.content}>
          {goals.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons name="flag-outline" size={64} color={theme.textMuted} />
              <Text style={styles.emptyTitle}>No goals yet</Text>
              <Text style={styles.emptySubtitle}>
                Create a sinking fund (vacation, car repair, emergency) and track progress.
              </Text>
            </View>
          )}

          {goals.map((g) => {
            const pct = g.target_amount > 0 ? Math.min(100, (g.current_amount / g.target_amount) * 100) : 0;
            return (
              <View key={g.id} style={[styles.goalCard, { backgroundColor: theme.surface }]}>
                <View style={styles.goalTop}>
                  <Text style={[styles.goalName, { color: theme.text }]}>{g.name}</Text>
                  <TouchableOpacity onPress={() => handleDelete(g.id)}>
                    <Ionicons name="trash-outline" size={18} color={theme.danger} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.goalAmount, { color: theme.textMuted }]}>
                  ${g.current_amount.toFixed(2)} / ${g.target_amount.toFixed(2)}
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
                  <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: theme.primary }]} />
                </View>
                <TouchableOpacity
                  style={[styles.contributeBtn, { borderColor: theme.primary }]}
                  onPress={() => setContributeId(g.id)}
                >
                  <Text style={[styles.contributeText, { color: theme.primary }]}>+ Add money</Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {!showForm && (
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
              onPress={() => setShowForm(true)}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addBtnText}>New Goal</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Modal visible={showForm} transparent animationType="slide" onRequestClose={() => setShowForm(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>New Savings Goal</Text>
            <TextInput style={[styles.input, { borderColor: theme.border, color: theme.text }]} placeholder="Goal name" placeholderTextColor={theme.textMuted} value={name} onChangeText={setName} />
            <TextInput style={[styles.input, { borderColor: theme.border, color: theme.text }]} placeholder="Target amount" placeholderTextColor={theme.textMuted} keyboardType="numeric" value={target} onChangeText={setTarget} />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.border }]} onPress={() => setShowForm(false)}>
                <Text style={{ color: theme.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.primary }]} onPress={handleAdd}>
                <Text style={{ color: "#fff" }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!contributeId} transparent animationType="slide" onRequestClose={() => setContributeId(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Money</Text>
            <TextInput style={[styles.input, { borderColor: theme.border, color: theme.text }]} placeholder="Amount" placeholderTextColor={theme.textMuted} keyboardType="numeric" value={contributeAmount} onChangeText={setContributeAmount} />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.border }]} onPress={() => setContributeId(null)}>
                <Text style={{ color: theme.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.primary }]} onPress={handleContribute}>
                <Text style={{ color: "#fff" }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", marginHorizontal: 40, marginTop: 5 },
  content: { padding: 15 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyContainer: { alignItems: "center", marginTop: 80, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: "#888", textAlign: "center", marginTop: 8 },
  goalCard: { padding: 18, borderRadius: 14, marginBottom: 14, elevation: 2 },
  goalTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalName: { fontSize: 18, fontWeight: "bold" },
  goalAmount: { fontSize: 14, marginTop: 6 },
  progressTrack: { height: 10, borderRadius: 5, marginTop: 10, overflow: "hidden" },
  progressFill: { height: 10, borderRadius: 5 },
  contributeBtn: { marginTop: 12, borderRadius: 8, borderWidth: 1, alignItems: "center", paddingVertical: 8 },
  contributeText: { fontWeight: "600" },
  addBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 12, paddingVertical: 14, marginTop: 6 },
  addBtnText: { color: "#fff", fontWeight: "600", marginLeft: 6 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { borderRadius: 20, padding: 25, width: "85%", elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { borderWidth: 1, borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 14 },
  modalButtons: { flexDirection: "row", marginTop: 6 },
  modalBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center", marginLeft: 6 },
});

export default SavingsGoals;

