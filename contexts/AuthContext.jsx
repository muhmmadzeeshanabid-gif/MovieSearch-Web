import { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "@/lib/firebase";
import { getUser as getLocalUser, login as loginLocalUser, signup as signupLocalUser, logout as logoutLocalUser } from "@/lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);

  useEffect(() => {
    let unsubscribe = () => {};

    if (auth) {
      try {
        // Handle Google Redirect login results if popups were blocked
        getRedirectResult(auth).then((result) => {
          if (result?.user) {
            setUser({
              uid: result.user.uid,
              email: result.user.email,
              name: result.user.displayName || result.user.email?.split("@")[0] || "User",
              photoURL: result.user.photoURL || null,
            });
          }
        }).catch((err) => {
          console.warn("Redirect result error:", err);
        });

        // Listen for live Firebase Auth state changes
        unsubscribe = onAuthStateChanged(
          auth,
          (currentUser) => {
            if (currentUser) {
              setUser({
                uid: currentUser.uid,
                email: currentUser.email,
                name: currentUser.displayName || currentUser.email?.split("@")[0] || "User",
                photoURL: currentUser.photoURL || null,
              });
            } else {
              setUser(getLocalUser());
            }
            setIsReady(true);
          },
          (error) => {
            console.warn("Auth state change error:", error);
            setUser(getLocalUser());
            setIsReady(true);
          }
        );
      } catch (err) {
        console.warn("Firebase Auth listener failed, falling back to local:", err);
        setUser(getLocalUser());
        setIsReady(true);
      }
    } else {
      setUser(getLocalUser());
      setIsReady(true);
    }

    return () => unsubscribe();
  }, []);

  const openLogin = () => {
    setIsSignupOpen(false);
    setIsLoginOpen(true);
  };

  const closeLogin = () => {
    setIsLoginOpen(false);
  };

  const openSignup = () => {
    setIsLoginOpen(false);
    setIsSignupOpen(true);
  };

  const closeSignup = () => {
    setIsSignupOpen(false);
  };

  const login = async (email, password) => {
    if (auth) {
      try {
        const res = await signInWithEmailAndPassword(auth, email, password);
        setIsLoginOpen(false);
        setIsSignupOpen(false);
        return { success: true, user: res.user };
      } catch (err) {
        console.warn("Firebase Login Error, falling back to local:", err);
        if (err.code === "auth/unauthorized-domain" || err.code === "auth/invalid-api-key") {
          const localUser = loginLocalUser(email);
          setUser(localUser);
          setIsLoginOpen(false);
          setIsSignupOpen(false);
          return { success: true, user: localUser };
        }
        throw err;
      }
    } else {
      const localUser = loginLocalUser(email);
      setUser(localUser);
      setIsLoginOpen(false);
      setIsSignupOpen(false);
      return { success: true, user: localUser };
    }
  };

  const signup = async (name, email, password) => {
    if (auth) {
      try {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        if (name && res.user) {
          await updateProfile(res.user, { displayName: name });
        }
        setIsLoginOpen(false);
        setIsSignupOpen(false);
        return { success: true, user: res.user };
      } catch (err) {
        console.warn("Firebase Signup Error, falling back to local:", err);
        if (err.code === "auth/unauthorized-domain" || err.code === "auth/invalid-api-key") {
          const localUser = signupLocalUser(name, email);
          setUser(localUser);
          setIsLoginOpen(false);
          setIsSignupOpen(false);
          return { success: true, user: localUser };
        }
        throw err;
      }
    } else {
      const localUser = signupLocalUser(name, email);
      setUser(localUser);
      setIsLoginOpen(false);
      setIsSignupOpen(false);
      return { success: true, user: localUser };
    }
  };

  const loginWithGoogle = async () => {
    if (auth && googleProvider) {
      try {
        const res = await signInWithPopup(auth, googleProvider);
        setIsLoginOpen(false);
        setIsSignupOpen(false);
        return { success: true, user: res.user };
      } catch (err) {
        console.warn("Google Auth Popup error, trying redirect fallback:", err);
        const isPopupBlocked =
          err.code === "auth/popup-blocked" ||
          err.code === "auth/popup-closed-by-user" ||
          err.code === "auth/cancelled-popup-request" ||
          err.message?.includes("popup");

        if (isPopupBlocked) {
          try {
            await signInWithRedirect(auth, googleProvider);
            return { success: true, redirecting: true };
          } catch (redirectErr) {
            console.error("Google Redirect Auth error:", redirectErr);
            throw redirectErr;
          }
        }
        throw err;
      }
    } else {
      const localUser = loginLocalUser("googleuser@gmail.com");
      setUser(localUser);
      setIsLoginOpen(false);
      setIsSignupOpen(false);
      return { success: true, user: localUser };
    }
  };

  const logout = async () => {
    try {
      if (auth) {
        await signOut(auth);
      }
      logoutLocalUser();
      setUser(null);
    } catch (err) {
      console.warn("Logout error:", err);
      logoutLocalUser();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isReady,
        isLoginOpen,
        isSignupOpen,
        openLogin,
        closeLogin,
        openSignup,
        closeSignup,
        login,
        signup,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
