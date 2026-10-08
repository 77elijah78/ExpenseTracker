import * as SQLite from "expo-sqlite";
import { getDB } from "./db";

export const addCategoryQuery = async (name: string, icon: string, userId: number) => {
  const database = await getDB();
  return database.runAsync(
    "INSERT INTO categories (name, icon, user_id) VALUES (?, ?, ?)",
    [name, icon, userId]
  );
};

export const getCategoriesQuery = async (userId: number) => {
  const database = await getDB();
  return database.getAllAsync("SELECT * FROM categories WHERE user_id = ?", [userId]);
};

export const addExpenseQuery = async (
  amount: number,
  description: string,
  date: string,
  categoryId?: number,
  currency?: string,
  userId?: number,
  isRecurring?: boolean,
  recurrence?: string | null
) => {
  const database = await getDB();
  let catName: string | null = null;
  if (categoryId != null) {
    const row = await database.getFirstAsync<{ name: string } | null>(
      "SELECT name FROM categories WHERE id = ?",
      [categoryId]
    );
    catName = row?.name ?? null;
  }
  return database.runAsync(
    "INSERT INTO expenses (amount, description, date, category_id, category, currency, user_id, is_recurring, recurrence) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [amount, description, date, categoryId ?? null, catName, currency ?? "USD", userId ?? 1, isRecurring ? 1 : 0, recurrence ?? null]
  );
}

export const getAllExpensesQuery = async (userId: number) => {
  const database = await getDB();
  return database.getAllAsync(
    "SELECT e.*, c.name as category_name FROM expenses e LEFT JOIN categories c ON e.category_id = c.id WHERE e.user_id = ? ORDER BY e.date DESC",
    [userId]
  )
}

export const deleteExpenseQuery = async (expenseId: number) => {
  const database = await getDB();
  return database.runAsync("DELETE FROM expenses WHERE id = ?", [expenseId]);
};

export const getExpenseByIdQuery = async (expenseId: number) => {
  const database = await getDB();
  return database.getFirstAsync("SELECT * FROM expenses WHERE id = ?", [expenseId]);
};

export const updateExpenseQuery = async (expenseId: number, amount: number, description: string, date: string, categoryId?: number, currency?: string) => {
  const database = await getDB();
  let catName: string | null = null;
  if (categoryId != null) {
    const row = await database.getFirstAsync<{ name: string } | null>(
      "SELECT name FROM categories WHERE id = ?",
      [categoryId]
    );
    catName = row?.name ?? null;
  }
  return database.runAsync(
    "UPDATE expenses SET amount = ?, description = ?, date = ?, category_id = ?, category = ?, currency = ? WHERE id = ?",
    [amount, description, date, categoryId ?? null, catName, currency ?? "USD", expenseId]
  );
};

export const getUserByEmailQuery = async (email: string) => {
  const database = await getDB();
  return database.getFirstAsync("SELECT * FROM users WHERE email = ?", [email]);
};

export const createUserQuery = async (name: string, email: string, password: string) => {
  const database = await getDB();
  return database.runAsync(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, password]
  );
};

export const setBudgetQuery = async (amount: number, period: string, userId: number) => {
  const database = await getDB();
  return database.runAsync(
    "INSERT OR REPLACE INTO budgets (amount, period, user_id) VALUES (?, ?, ?)",
    [amount, period, userId]
  );
};

export const getBudgetQuery = async (userId: number) => {
  const database = await getDB();
  return database.getFirstAsync("SELECT * FROM budgets WHERE user_id = ?", [userId]) as Promise<{ id: number; amount: number; period: string; user_id: number } | null>;
};

export const deleteBudgetQuery = async (userId: number) => {
  const database = await getDB();
  return database.runAsync("DELETE FROM budgets WHERE user_id = ?", [userId]);
};

// ---- Savings goals ----
export const addSavingsGoalQuery = async (name: string, target: number, userId: number) => {
  const database = await getDB();
  return database.runAsync(
    "INSERT INTO savings_goals (name, target_amount, user_id) VALUES (?, ?, ?)",
    [name, target, userId]
  );
};

export const getSavingsGoalsQuery = async (userId: number) => {
  const database = await getDB();
  return database.getAllAsync("SELECT * FROM savings_goals WHERE user_id = ? ORDER BY id DESC", [userId]);
};

export const contributeGoalQuery = async (goalId: number, amount: number) => {
  const database = await getDB();
  return database.runAsync(
    "UPDATE savings_goals SET current_amount = current_amount + ? WHERE id = ?",
    [amount, goalId]
  );
};

export const deleteGoalQuery = async (goalId: number) => {
  const database = await getDB();
  return database.runAsync("DELETE FROM savings_goals WHERE id = ?", [goalId]);
};

// ---- Audit log ----
export const addAuditLogQuery = async (
  action: string,
  entity: string,
  entityId: number | null,
  detail: string,
  userId: number
) => {
  const database = await getDB();
  return database.runAsync(
    "INSERT INTO audit_log (action, entity, entity_id, detail, user_id) VALUES (?, ?, ?, ?, ?)",
    [action, entity, entityId, detail, userId]
  );
};

export const getAuditLogQuery = async (userId: number) => {
  const database = await getDB();
  return database.getAllAsync(
    "SELECT * FROM audit_log WHERE user_id = ? ORDER BY id DESC LIMIT 50",
    [userId]
  );
};

// ---- Streaks ----
export const getStreakQuery = async (userId: number) => {
  const database = await getDB();
  return database.getFirstAsync("SELECT * FROM streaks WHERE user_id = ?", [userId]) as Promise<{
    current_streak: number;
    longest_streak: number;
    last_logged_date: string | null;
  } | null>;
};

export const updateStreakQuery = async (userId: number, streak: number, longest: number, lastDate: string) => {
  const database = await getDB();
  return database.runAsync(
    `INSERT INTO streaks (user_id, current_streak, longest_streak, last_logged_date)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       current_streak = excluded.current_streak,
       longest_streak = excluded.longest_streak,
       last_logged_date = excluded.last_logged_date`,
    [userId, streak, longest, lastDate]
  );
};

// ---- Recurring expenses ----
export const getRecurringExpensesQuery = async (userId: number) => {
  const database = await getDB();
  return database.getAllAsync(
    "SELECT * FROM expenses WHERE user_id = ? AND is_recurring = 1 ORDER BY next_due ASC",
    [userId]
  );
};

export const getMerchantSuggestionsQuery = async (userId: number) => {
  const database = await getDB();
  const rows = await database.getAllAsync(
    "SELECT DISTINCT description FROM expenses WHERE user_id = ? AND description IS NOT NULL ORDER BY date DESC LIMIT 20",
    [userId]
  ) as { description: string }[];
  return rows.map((r) => r.description).filter(Boolean);
};