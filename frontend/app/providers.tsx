"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { User, UserBalance } from "@/lib/types";
import { api } from "@/lib/api";

interface WalletContextType {
  user: User | null;
  userId: string | null;
  walletAddress: string | null;
  balances: UserBalance | null;
  isConnecting: boolean;
  connectWallet: (
    walletAddress: string,
    legalName: string,
    email: string,
    passportPhoto?: string | null,
  ) => Promise<void>;
  disconnectWallet: () => void;
  loadUserData: (userId: string) => Promise<void>;
  refreshBalances: (userId: string) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [balances, setBalances] = useState<UserBalance | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Restore user from localStorage on mount
  React.useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);
        // Also try to restore balances
        if (parsedUser.id) {
          api
            .getUserBalances(parsedUser.id)
            .then(setBalances)
            .catch(console.error);
        }
      } catch (error) {
        console.error("Failed to restore user from localStorage:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  const connectWallet = useCallback(
    async (
      walletAddress: string,
      legalName: string,
      email: string,
      passportPhoto?: string | null,
    ) => {
      setIsConnecting(true);
      try {
        const newUser = await api.registerUser(
          walletAddress,
          legalName,
          email,
          passportPhoto,
        );
        setUser(newUser);

        // Load initial balances
        const userBalances = await api.getUserBalances(newUser.id);
        setBalances(userBalances);

        // Store in localStorage for persistence
        localStorage.setItem("user", JSON.stringify(newUser));
      } catch (error) {
        console.error("Failed to connect wallet:", error);
        throw error;
      } finally {
        setIsConnecting(false);
      }
    },
    [],
  );

  const disconnectWallet = useCallback(() => {
    setUser(null);
    setBalances(null);
    localStorage.removeItem("user");
  }, []);

  const loadUserData = useCallback(async (userId: string) => {
    try {
      const userData = await api.getUserProfile(userId);
      setUser(userData);

      const userBalances = await api.getUserBalances(userId);
      setBalances(userBalances);
    } catch (error) {
      console.error("Failed to load user data:", error);
    }
  }, []);

  const refreshBalances = useCallback(async (userId: string) => {
    try {
      const userBalances = await api.getUserBalances(userId);
      setBalances(userBalances);
    } catch (error) {
      console.error("Failed to refresh balances:", error);
    }
  }, []);

  const value: WalletContextType = {
    user,
    userId: user?.id || null,
    walletAddress: user?.walletAddress || null,
    balances,
    isConnecting,
    connectWallet,
    disconnectWallet,
    loadUserData,
    refreshBalances,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};
