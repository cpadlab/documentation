import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "documentation-theme";

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: ResolvedTheme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): Theme {
    if (typeof window === "undefined") return "system";
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "light" || stored === "dark" || stored === "system") {
            return stored;
        }
    } catch {}
    return "system";
}

function applyThemeClass(resolved: ResolvedTheme) {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", resolved === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    
    const [theme, setThemeState] = useState<Theme>(() => {
        const initial = getStoredTheme();
        const resolved = initial === "system" ? getSystemTheme() : initial;
        applyThemeClass(resolved);
        return initial;
    });

    const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
        getSystemTheme(),
    );

    const resolvedTheme: ResolvedTheme =
        theme === "system" ? systemTheme : theme;

    useEffect(() => {
        applyThemeClass(resolvedTheme);
    }, [resolvedTheme]);

    useEffect(() => {

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
            setSystemTheme(media.matches ? "dark" : "light");
        };

        media.addEventListener("change", handleChange);
        return () => media.removeEventListener("change", handleChange);

    }, []);

    const setTheme = useCallback((nextTheme: Theme) => {
        setThemeState(nextTheme);
        try {
            window.localStorage.setItem(STORAGE_KEY, nextTheme);
        } catch {}
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    }, [resolvedTheme, setTheme]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme,
            resolvedTheme,
            setTheme,
            toggleTheme,
        }),
        [theme, resolvedTheme, setTheme, toggleTheme],
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme() {
    
    const ctx = useContext(ThemeContext);
    
    if (!ctx) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    
    return ctx;

}
