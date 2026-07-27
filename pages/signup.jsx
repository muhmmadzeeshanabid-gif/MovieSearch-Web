import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { openSignup, user, isReady } = useAuth();

  useEffect(() => {
    if (isReady) {
      if (!user) {
        openSignup();
      }
      router.replace("/");
    }
  }, [isReady, user, openSignup, router]);

  return null;
}
