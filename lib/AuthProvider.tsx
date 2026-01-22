// lib/AuthProvider.tsx
import React, { createContext, useEffect, useState, ReactNode } from "react";
import { auth } from "../firebase"; // adjust the path to your firebase.ts
import { onAuthStateChanged, User } from "firebase/auth";

interface AuthContextProps {
  user: User | null;
}

export const AuthContext = createContext<AuthContextProps>({ user: null });

interface Props {
  children: ReactNode;
}

export default function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return null; // or a splash/loading screen
  }

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}
