"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { DashboardUser } from "@/lib/user-service";

type UserDetailContextValue = {
  user: DashboardUser;
  refresh: () => void;
};

const UserDetailContext = createContext<UserDetailContextValue | null>(null);

export function UserDetailProvider({
  user,
  children,
}: {
  user: DashboardUser;
  children: ReactNode;
}) {
  return (
    <UserDetailContext.Provider value={{ user, refresh: () => window.location.reload() }}>
      {children}
    </UserDetailContext.Provider>
  );
}

export function useUserDetail(): UserDetailContextValue {
  const ctx = useContext(UserDetailContext);
  if (!ctx) throw new Error("useUserDetail must be used within UserDetailProvider");
  return ctx;
}
