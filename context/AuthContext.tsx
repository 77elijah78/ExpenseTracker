import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getUserByEmailQuery, createUserQuery } from "@/database/queries";
import { seedDatabase } from "@/database/seed";
import { hashPassword, verifyPassword } from "@/utils/crypto";
import { UserType } from "@/types";

interface AuthContextType {
  user: UserType | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const stored = await getUserByEmailQuery("user@example.com");
        if (stored) {
          setUser(stored as UserType);
        }
      } catch (error) {
        console.error("Failed to load user session:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const found = await getUserByEmailQuery(email) as (UserType & { password?: string }) | null;
      if (!found) {
        return { success: false, error: "User not found. Please sign up first." };
      }
      const valid = await verifyPassword(password, found.password);
      if (!valid) {
        return { success: false, error: "Incorrect password. Please try again." };
      }
      setUser(found as UserType);
      await seedDatabase((found as UserType).id || 1);
      return { success: true };
    } catch (error) {
      return { success: false, error: "Sign in failed. Please try again." };
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      const existing = await getUserByEmailQuery(email);
      if (existing) {
        return { success: false, error: "Email already registered." };
      }
      const hashed = await hashPassword(password);
      await createUserQuery(name, email, hashed);
      const newUser = await getUserByEmailQuery(email);
      if (newUser) {
        const user = newUser as UserType;
        setUser(user);
        await seedDatabase(user.id || 1);
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "Sign up failed." };
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
