"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

// This is a custom hook to simplify accessing the auth context.
// It was named use-toast.ts in the prompt, but it's for auth.
// Renaming to use-auth.ts to be more descriptive.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
