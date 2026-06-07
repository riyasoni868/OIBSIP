"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, type User } from "@/lib/store";

interface UseAuthGuardOptions {
  requiredRole?: "admin" | "user";
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/login");
      return;
    }
    if (options.requiredRole && currentUser.role !== options.requiredRole) {
      router.push("/login");
      return;
    }
    setUser(currentUser);
    setIsLoading(false);
  }, [router, options.requiredRole]);

  return { user, isLoading };
}
