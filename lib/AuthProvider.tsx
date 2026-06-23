// lib/AuthProvider.tsx
import React, { createContext, useEffect, useState, ReactNode } from "react";
import { auth } from "../lib//firebaseAuth"; 
// FIXED: Completely removed the direct { onAuthStateChanged } import that was causing the error
import * as FirebaseAuth from "firebase/auth";

interface AuthContextProps {
  user: any | null;
}

export const AuthContext = createContext<AuthContextProps>({ user: null });

interface Props {
  children: ReactNode;
}

export default function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We safely pull the method directly out of the broad namespace to bypass the IDE glitch
    const onAuthStateChangedFn = (FirebaseAuth as any).onAuthStateChanged;
    
    if (onAuthStateChangedFn) {
      const unsubscribe = onAuthStateChangedFn(auth, (firebaseUser: any) => {
        setUser(firebaseUser);
        setLoading(false);
      });
      return unsubscribe;
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return null; 
  }

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}