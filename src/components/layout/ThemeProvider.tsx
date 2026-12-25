"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            // Guard against "Cannot set property fetch of #<Window> which has only a getter"
            try {
              if (typeof window !== "undefined") {
                var suppressFetchError = function(e) {
                  var msg = (e && e.message) || (e && e.reason && e.reason.message) || "";
                  if (typeof msg === "string" && msg.indexOf("Cannot set property fetch") !== -1) {
                    if (e.preventDefault) e.preventDefault();
                    if (e.stopPropagation) e.stopPropagation();
                    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
                    return true;
                  }
                };
                window.addEventListener("error", suppressFetchError, true);
                window.addEventListener("unhandledrejection", suppressFetchError, true);

                if (typeof console !== "undefined" && console.error) {
                  var _origErr = console.error;
                  console.error = function() {
                    for (var i = 0; i < arguments.length; i++) {
                      var arg = arguments[i];
                      var str = (arg && arg.message) || (typeof arg === "string" ? arg : "");
                      if (typeof str === "string" && str.indexOf("Cannot set property fetch") !== -1) {
                        return;
                      }
                    }
                    return _origErr.apply(console, arguments);
                  };
                }
              }
            } catch (e) {}

            // Siempre claro al entrar; oscuro solo si el visitante lo eligió con la luna.
            try {
              if (localStorage.getItem('semta-theme') === 'dark') {
                document.documentElement.classList.add('dark');
              } else {
                document.documentElement.classList.remove('dark');
              }
            } catch (e) {}

            try {
              if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(regs) {
                  for (var i = 0; i < regs.length; i++) {
                    regs[i].unregister();
                  }
                });
                if ('caches' in window) {
                  caches.keys().then(function(keys) {
                    keys.forEach(function(k) { caches.delete(k); });
                  });
                }
              }
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    try {
      // Siempre claro al entrar; no se copia el modo oscuro del equipo.
      if (localStorage.getItem("semta-theme") === "dark") {
        setThemeState("dark");
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {}
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem("semta-theme", newTheme);
      if (newTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {}
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    // Provide fallback during SSR
    return {
      theme: "light",
      toggleTheme: () => {},
      setTheme: () => {},
    };
  }
  return context;
}
