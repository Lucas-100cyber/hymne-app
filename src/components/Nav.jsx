
import {
  LibraryBig,
  UserRound,
  Search,
  Sun,
  Moon,
  Eclipse,
  ChevronDown,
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
import appLogo from "../assets/logo.png";

import Library from "../tabs/Library";
import SearchTab from "../tabs/SearchTab";
import Profile from "../tabs/Profile";

const tabs = [
  { id: "library", label: "Library", icon: LibraryBig },
  { id: "search", label: "Search", icon: Search },
  { id: "profile", label: "Profile", icon: UserRound },
];

const appearanceModes = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "amoled", label: "AMOLED", icon: Eclipse },
];

const appLanguages = [
  { value: "en", label: "English" },
  { value: "ny", label: "Chichewa" },
  { value: "tum", label: "Chitumbuka" },
];

export default function Nav() {
  const [activeId, setActiveId] = useState("search");
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const activeIdRef = useRef("search");
  const touchStartRef = useRef(null);
  const languagePickerRef = useRef(null);
  const languageTriggerRef = useRef(null);
  const { runBackHandler } = useBackNavigation();
  const {
    t,
    theme,
    setTheme,
    appLanguage,
    setAppLanguage,
  } = useSongLibrary();

  const isNative = Capacitor.isNativePlatform();
  const selectedLanguageLabel =
    appLanguages.find((option) => option.value === appLanguage)?.label ??
    appLanguages[0].label;

  useEffect(() => {
    if (!languageMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!languagePickerRef.current?.contains(event.target)) {
        setLanguageMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
        languageTriggerRef.current?.focus();
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [languageMenuOpen]);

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
    if (languageMenuOpen) {
      setLanguageMenuOpen(false);
      return true;
    }

    if (runBackHandler()) return true;

    if (activeIdRef.current !== "search") {
      activeIdRef.current = "search";
      setActiveId("search");
      return true;
    }

    return false;
  }, [languageMenuOpen, runBackHandler]);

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

  const activeNavigationClass =
    theme === "amoled"
      ? "amoled-active-nav bg-[#173524] text-[#D9F2DF]"
      : theme === "dark"
        ? "bg-[#293E31] text-[#D9F2DF]"
        : "bg-[#E1EEE5] text-[#245C45]";

  return (
    <div className="min-h-screen app-theme">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col overflow-y-auto border-r border-gray-200 bg-white/95 px-4 py-6 shadow-sm backdrop-blur-xl lg:flex">
        <div className="mb-8 flex items-center gap-4 px-2">
          <img
            src={appLogo}
            alt=""
            className="size-12 shrink-0 rounded-xl bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-4 text-gray-900">
              Nyimbo Za
            </p>
            <p className="truncate text-sm font-extrabold leading-4 text-gray-900">
              Chitsitsimutso
            </p>
          </div>
        </div>

        <nav aria-label={t("Main navigation")} className="space-y-2">
          {tabs.map((tab) => {
            const isActive = activeId === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateTo(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                  isActive
                    ? activeNavigationClass
                    : theme === "light"
                      ? "text-gray-600 hover:bg-gray-50 hover:text-[#245C45]"
                      : "text-[#A4B2A8] hover:bg-white/5 hover:text-[#D9F2DF]"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
                <span>{t(tab.label)}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-5 border-t border-gray-200 pt-5">
          <section>
            <h2
              id="sidebar-language-label"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500"
            >
              {t("Language")}
            </h2>
            <div
              ref={languagePickerRef}
              className="relative"
              data-swipe-ignore
            >
              <button
                ref={languageTriggerRef}
                type="button"
                aria-label={t("Choose your app language.")}
                aria-haspopup="listbox"
                aria-expanded={languageMenuOpen}
                aria-controls="sidebar-language-options"
                onClick={() => setLanguageMenuOpen((open) => !open)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 ${
                  theme === "light"
                    ? "border-[#A9C3B0] bg-white text-[#173D30] focus-visible:ring-[#245C45]/30"
                    : theme === "amoled"
                      ? "border-[#31563A] bg-[#111813] text-[#D9F2DF] focus-visible:ring-[#6F9C7A]/40"
                      : "border-[#35463B] bg-[#1C2922] text-[#F3F7F3] focus-visible:ring-[#6F9C7A]/40"
                }`}
              >
                <span>{selectedLanguageLabel}</span>
                <ChevronDown
                  size={18}
                  className={`transition-transform ${languageMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {languageMenuOpen && (
                <div
                  id="sidebar-language-options"
                  role="listbox"
                  aria-labelledby="sidebar-language-label"
                  className="theme-card relative z-10 mt-2 overflow-hidden rounded-xl p-1 shadow-sm"
                >
                  {appLanguages.map((option) => {
                    const selected = appLanguage === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setAppLanguage(option.value);
                          setLanguageMenuOpen(false);
                          languageTriggerRef.current?.focus();
                        }}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                          selected
                            ? theme === "light"
                              ? "bg-[#E1EEE5] text-[#173D30]"
                              : "bg-[#173524] text-[#D9F2DF]"
                            : theme === "light"
                              ? "text-[#344B3B] hover:bg-[#F1F7F3]"
                              : "text-[#A4B2A8] hover:bg-[#293E31]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? theme === "light"
                                ? "border-[#245C45]"
                                : "border-[#8BC5A0]"
                              : theme === "light"
                                ? "border-[#A9C3B0]"
                                : "border-[#568365]"
                          }`}
                        >
                          {selected && (
                            <span
                              className={`size-2 rounded-full ${
                                theme === "light"
                                  ? "bg-[#245C45]"
                                  : "bg-[#8BC5A0]"
                              }`}
                            />
                          )}
                        </span>
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
              {t("Appearance")}
            </h2>
            <div className="grid grid-cols-3 gap-1.5">
              {appearanceModes.map((mode) => {
                const Icon = mode.icon;
                const isSelected = theme === mode.id;

                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setTheme(mode.id)}
                    aria-label={t(mode.label)}
                    aria-pressed={isSelected}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-semibold transition ${
                      isSelected
                        ? activeNavigationClass
                        : theme === "light"
                          ? "border-gray-200 text-gray-500 hover:bg-gray-50"
                          : "border-[#35463B] text-[#A4B2A8] hover:bg-white/5"
                    }`}
                  >
                    <Icon size={16} />
                    <span className="truncate">{t(mode.label)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </aside>

      <main
        className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-32 sm:px-6 lg:mx-0 lg:ml-60 lg:mr-auto lg:w-[calc(100%-15rem)] lg:px-8 lg:pt-8 lg:pb-8"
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
      <nav className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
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
