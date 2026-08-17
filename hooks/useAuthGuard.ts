import { useEffect } from "react";
import { router } from "expo-router";
import { useAuth } from "@/context/AuthContext";

export const useAuthGuard = () => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/SignIn");
    }
  }, [isAuthenticated, isLoading]);

  return { isAuthenticated, isLoading };
};
