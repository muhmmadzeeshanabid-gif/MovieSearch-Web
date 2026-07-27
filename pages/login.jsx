import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { openLogin, user, isReady } = useAuth();

  useEffect(() => {
    if (isReady) {
      if (!user) {
        openLogin();
      }
      router.replace("/");
    }
  }, [isReady, user, openLogin, router]);

  return null;
}
