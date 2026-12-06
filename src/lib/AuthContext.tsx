"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./firebase";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  
  const router = useRouter();
  const pathname = usePathname();

  // Listen to Firebase auth state changes
  useEffect(() => {
    let splashDone = false;

    // Show splash for at least 1.2s for premium feel
    const splashTimer = setTimeout(() => {
      splashDone = true;
    }, 1200);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      // After splash minimum time has passed, hide loading
      if (splashDone) {
        setLoading(false);
      } else {
        // Wait until splash is done then reveal
        const remaining = setTimeout(() => {
          setLoading(false);
        }, 1200);
        // Clean up the inner timer if component unmounts
        return () => clearTimeout(remaining);
      }
    });

    // Fallback: if Firebase never fires (e.g. no network), unblock after 3s
    const fallback = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => {
      unsubscribe();
      clearTimeout(splashTimer);
      clearTimeout(fallback);
    };
  }, []);

  // Protect routes based on auth state
  useEffect(() => {
    if (loading) return;
    if (user && pathname === "/login") {
      // User is logged in but still on login page — send them home
      router.push("/");
    } else if (!user && pathname !== "/login") {
      // User is not logged in and on a protected page — send to login
      router.push("/login");
    }
  }, [user, loading, pathname, router]);

  // Only dismiss splash screen when we are on a valid page to prevent flashing
  useEffect(() => {
    if (!loading && (user || pathname === "/login")) {
      setShowSplash(false);
    }
  }, [loading, user, pathname]);

  const value = useMemo(() => ({ user, loading }), [user, loading]);
  const isAuthorized = user || pathname === "/login";

  return (
    <AuthContext.Provider value={value}>
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gray-50"
          >
            <div className="relative flex flex-col items-center">
              {/* Subtle glowing ring behind logo */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="absolute inset-0 -z-10 flex items-center justify-center"
              >
                <div className="w-40 h-40 bg-[#6C3BFF]/20 rounded-full blur-2xl animate-pulse"></div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Image
                  src="/logo.png"
                  alt="CampusGPT Logo"
                  width={96}
                  height={96}
                  className="object-contain drop-shadow-md"
                  priority
                />
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="mt-6 text-3xl font-bold tracking-tight text-gray-900"
              >
                Campus<span className="text-[#6C3BFF]">GPT</span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-2 text-sm text-gray-500 font-medium tracking-wide uppercase"
              >
                Your AI College Assistant
              </motion.p>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.6 }}
                className="mt-12"
              >
                <div className="w-6 h-6 border-2 border-[#6C3BFF]/30 border-t-[#6C3BFF] rounded-full animate-spin"></div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!loading && isAuthorized && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
