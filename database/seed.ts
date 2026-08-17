import { getDB } from "./db";
import { addCategoryQuery } from "./queries";

const DEFAULT_CATEGORIES = [
  { name: "Travel", icon: "travel" },
  { name: "Food", icon: "food" },
  { name: "Car", icon: "car" },
  { name: "Work", icon: "work" },
  { name: "Shopping", icon: "shopping" },
  { name: "Bills", icon: "bills" },
  { name: "Entertainment", icon: "entertainment" },
  { name: "Health", icon: "health" },
];

export const seedDefaultCategories = async (userId: number) => {
  try {
    const database = await getDB();
    const existing = await database.getAllAsync("SELECT * FROM categories WHERE user_id = ?", [userId]);
    
    if (existing && existing.length > 0) {
      return;
    }

    for (const category of DEFAULT_CATEGORIES) {
      await addCategoryQuery(category.name, category.icon, userId);
    }
  } catch (error) {
    console.error("Failed to seed default categories:", error);
  }
};

export const seedDatabase = async (userId: number) => {
  await seedDefaultCategories(userId);
};
