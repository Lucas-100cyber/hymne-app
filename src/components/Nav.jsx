
import {
  LibraryBig,
  UserRound,
  Search,
} from "lucide-react";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { AnimatePresence, motion } from "motion/react";
import { useBackNavigation } from "../context/BackNavigationContext";
import { useSongLibrary } from "../context/SongLibraryContext";

import Library from "../tabs/Library";
import SearchTab from "../tabs/SearchTab";
import Profile from "../tabs/Profile";

const tabs = [
  { id: "library", label: "Library", icon: LibraryBig },
  { id: "search", label: "Search", icon: Search },
  { id: "profile", label: "Profile", icon: UserRound },
];

export default function Nav() {
  const [activeId, setActiveId] = useState("search");
  const activeIdRef = useRef("search");
  const touchStartRef = useRef(null);
  const { runBackHandler } = useBackNavigation();
  const { t } = useSongLibrary();

  const isNative = Capacitor.isNativePlatform();

  // Update navigation history.
  const navigateTo = useCallback((tabId) => {
    if (!tabs.some((tab) => tab.id === tabId)) return;
    if (activeIdRef.current === tabId) return;

    activeIdRef.current = tabId;
    setActiveId(tabId);
  }, []);

  const handleTouchStart = (event) => {
    const target = event.target;
    const ignored = target instanceof Element &&
      target.closest(
        "[data-swipe-ignore], input, textarea, select, [contenteditable='true'], .overflow-x-auto"
      );

    if (event.touches.length !== 1 || ignored) {
      touchStartRef.current = null;
      return;
    }

    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!start || event.changedTouches.length !== 1) return;

    const end = event.changedTouches[0];
    const deltaX = end.clientX - start.x;
    const deltaY = end.clientY - start.y;

    if (Math.abs(deltaX) < 56 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) {
      return;
    }

    const currentIndex = tabs.findIndex(
      (tab) => tab.id === activeIdRef.current
    );
    const nextIndex = currentIndex + (deltaX < 0 ? 1 : -1);

    if (nextIndex >= 0 && nextIndex < tabs.length) {
      navigateTo(tabs[nextIndex].id);
    }
  };

  const navigateBack = useCallback(() => {
    if (runBackHandler()) return true;

    if (activeIdRef.current !== "search") {
      activeIdRef.current = "search";
      setActiveId("search");
      return true;
    }

    return false;
  }, [runBackHandler]);

  // Android hardware back button.
  useEffect(() => {
    if (!isNative) return;

    let backListener;

    const registerBackButton = async () => {
      backListener = await App.addListener(
        "backButton",
        async () => {
          const hasPreviousTab = navigateBack();

          if (!hasPreviousTab) {
            // Keep the app running in the background
            // instead of immediately exiting.
            await App.minimizeApp();
          }
        }
      );
    };

    registerBackButton();

    return () => {
      backListener?.remove();
    };
  }, [isNative, navigateBack]);

  // Browser back button.
  useEffect(() => {
    if (isNative) return;

    // Establish the initial browser history entry.
    window.history.replaceState(
      { hymnbook: true, tabId: "search" },
      ""
    );

    const handlePopState = () => {
      const hasPreviousTab = navigateBack();

      // Keep the app on its home screen instead of
      // accidentally leaving the app.
      if (!hasPreviousTab) {
        window.history.replaceState(
          { hymnbook: true, tabId: "search" },
          ""
        );
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isNative, navigateBack]);

  const renderTab = () => {
    switch (activeId) {

      case "library":
        return <Library />;

      case "search":
        return <SearchTab />;

      case "profile":
        return <Profile />;

      default:
        return <Search onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen app-theme">
      <main
        className="mx-auto w-full max-w-6xl px-4 pt-6 pb-32 sm:px-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeId}
            initial={{ opacity: 0, y: 8, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.995 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* BOTTOM NAVIGATION */}
      <nav className="fixed inset-x-0 bottom-0 z-50">
        <div className="flex min-w-screen items-center justify-around border-t border-gray-200 bg-white/95 p-2 shadow-[0_8px_30px_rgba(0,0,0,0.10)] backdrop-blur-3xl">
          {tabs.map((tab) => {
            const isActive = activeId === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateTo(tab.id)}
                aria-label={t(tab.label)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-w-0  flex-col items-center justify-center gap-1 rounded-full px-4 py-2 transition-all duration-200 ${
                  isActive
                    ? "amoled-active-nav min-w-20 bg-[#E1EEE5] text-[#2f483e]"
                    : "text-gray-600 hover:bg-gray-50 hover:text-[#245C45]"
                }`}
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />

                <span
                  className={`text-xs ${
                    isActive
                      ? "h-3 w-3 rounded-full bg-[#2f483e]"
                      : "font-medium"
                  }`}
                >
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex min-w-screen items-center justify-around bg-white/95 backdrop-blur-lg">
        <div className="bg-gray-300 w-30 mb-1 rounded-full h-1"></div>
        </div>
      </nav>
    </div>
  );
}
