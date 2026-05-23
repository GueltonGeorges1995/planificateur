"use client";

import { useContext } from "react";
import { AuthContext } from "@/components/providers/auth-provider";

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit etre utilise dans un AuthProvider.");
  }

  return context;
}
