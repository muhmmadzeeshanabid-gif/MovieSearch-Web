import { createContext, useContext, useEffect, useState } from "react";

const THEME_KEY = "movie_theme";
const DEFAULT_THEME = "dark";
const LIGHT_THEME = "light";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedTheme = window.localStorage.getItem(THEME_KEY);
    const validTheme = storedTheme === LIGHT_THEME ? LIGHT_THEME : DEFAULT_THEME;
    setTheme(validTheme);
    document.documentElement.dataset.theme = validTheme;
    if (validTheme === DEFAULT_THEME) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    setTheme((currentTheme) => {
      const nextTheme = currentTheme === DEFAULT_THEME ? LIGHT_THEME : DEFAULT_THEME;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(THEME_KEY, nextTheme);
        document.documentElement.dataset.theme = nextTheme;
        if (nextTheme === DEFAULT_THEME) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
      return nextTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}
