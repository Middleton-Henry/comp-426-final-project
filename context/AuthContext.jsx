"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true); 

  const userId = session?.user?.id ?? null;

  // Load initial session and keep it synced with auth events
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => setSession(nextSession)
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load profile row when signed in; clear it on sign out
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }

    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (error) console.error("Profile fetch failed:", error.message);
        setProfile(data ?? null);
      });
  }, [userId]);

  // Auth actions (DB trigger copies name and handle into profiles)
  const signUp = (email, password, name, handle) =>
    supabase.auth.signUp({ email, password, options: { data: { name, handle } } });

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signOut = () => supabase.auth.signOut();

  const value = { session, profile, loading, signUp, signIn, signOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);