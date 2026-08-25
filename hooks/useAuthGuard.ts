import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import { useEffect } from "react";

export const useAuthGuard = () => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/SignIn");
    }
  }, [isAuthenticated, isLoading]);

  return { isAuthenticated, isLoading };
};
