import { getStreakQuery, updateStreakQuery } from "@/database/queries";

export const recordActivity = async (userId: number) => {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  try {
    const row = await getStreakQuery(userId);
    let current = 1;
    let longest = 1;

    if (row) {
      longest = row.longest_streak || 1;
      if (row.last_logged_date === todayStr) {
        return; // already logged today, keep streak
      } else if (row.last_logged_date === yesterdayStr) {
        current = (row.current_streak || 0) + 1;
      } else {
        current = 1;
      }
      longest = Math.max(longest, current);
    }

    await updateStreakQuery(userId, current, longest, todayStr);
  } catch (error) {
    console.error("Streak update failed:", error);
  }
};
