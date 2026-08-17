import { getDB } from "@/database/db";
import { initializeSchema } from "@/database/schema";
import { Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {

  useEffect(() => {
    const initializeDB = async () => {
      try {
        const database = await getDB();
        await initializeSchema(database);
      } catch (error) {
        console.error("DB init error:", error);
      }
    };
    initializeDB();
  }, []);
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(root)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
    </Stack>
  );
}
