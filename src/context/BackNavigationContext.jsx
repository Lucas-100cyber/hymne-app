import {
  createContext,
  useCallback,
  useContext,
  useRef,
} from "react";

const BackNavigationContext = createContext(null);

export function BackNavigationProvider({ children }) {
  const handlersRef = useRef([]);

  const registerBackHandler = useCallback((handler) => {
    if (typeof handler !== "function") return () => {};

    handlersRef.current = [
      ...handlersRef.current.filter((item) => item !== handler),
      handler,
    ];

    return () => {
      handlersRef.current = handlersRef.current.filter(
        (item) => item !== handler
      );
    };
  }, []);

  const runBackHandler = useCallback(() => {
    for (let index = handlersRef.current.length - 1; index >= 0; index -= 1) {
      const handled = handlersRef.current[index]?.();

      if (handled) return true;
    }

    return false;
  }, []);

  return (
    <BackNavigationContext.Provider
      value={{ registerBackHandler, runBackHandler }}
    >
      {children}
    </BackNavigationContext.Provider>
  );
}

export function useBackNavigation() {
  const context = useContext(BackNavigationContext);

  if (!context) {
    throw new Error(
      "useBackNavigation must be used inside BackNavigationProvider"
    );
  }

  return context;
}
