
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  Moon,
  Sun,
  Eclipse,
  Flame,
  ChevronRight,
  ChevronDown,
  Shuffle,
} from "lucide-react";

import { songs } from "../data/songs";
import {
  useSongLibrary,
  getSongKey,
} from "../context/SongLibraryContext";

import { recordRecentlyOpened } from "../utils/recentSongs";
import CompactHymnReader from "../components/CompactHymnReader";
import { useBackNavigation } from "../context/BackNavigationContext";
import {
  formatCategory,
  formatLanguage,
  splitSongTitle,
} from "../utils/songTitle";

const weekdayKeys = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekdayAbbreviations = {
  en: ["M", "T", "W", "T", "F", "S", "S"],
  ny: ["Lo", "Wi", "Ta", "Na", "Sa", "We", "Mu"],
  tum: ["Ma", "Wi", "Ta", "Na", "Kh", "Su", "Ba"],
};

export default function Profile() {
  const {
    theme,
    setTheme,
    appLanguage,
    setAppLanguage,
    t,
    knownSongs,
    readingDays,
    getCurrentStreak,
    recordReading,
  } = useSongLibrary();

  const [selectedSong, setSelectedSong] = useState(null);
  const [streakExpanded, setStreakExpanded] = useState(() =>
    window.matchMedia("(min-width: 1024px)").matches
  );
  const [recommendationOffset, setRecommendationOffset] = useState(0);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languagePickerRef = useRef(null);
  const languageTriggerRef = useRef(null);
  const { registerBackHandler } = useBackNavigation();

  // Prepare the complete song catalogue.
  const allSongs = songs.flatMap((group) =>
    Object.entries(group.categories || {}).flatMap(
      ([category, categorySongs]) =>
        categorySongs.map((song) => ({
          ...song,
          language: group.language,
          category,
        }))
    )
  );

  // Remove duplicate songs.
  const uniqueSongs = [
    ...new Map(
      allSongs.map((song) => [getSongKey(song), song])
    ).values(),
  ];

  const knownCount = uniqueSongs.filter((song) =>
    knownSongs.includes(getSongKey(song))
  ).length;

  const percentage =
    uniqueSongs.length && knownCount > 0
      ? Math.max(1, Math.round((knownCount / uniqueSongs.length) * 100))
      : 0;

  // Recommend songs that haven't been marked as known.
  const recommendationPool = uniqueSongs.filter(
    (song) => !knownSongs.includes(getSongKey(song))
  );

  const recommendations = recommendationPool.length
    ? Array.from(
        { length: Math.min(5, recommendationPool.length) },
        (_, index) =>
          recommendationPool[
            (recommendationOffset + index) % recommendationPool.length
          ]
      )
    : [];

  // Weekly reading activity.
  const today = new Date();

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    const day = today.getDay();

    date.setDate(today.getDate() - ((day + 6) % 7) + index);

    return {
      label: weekdayAbbreviations[appLanguage][(date.getDay() + 6) % 7],
      fullLabel: t(weekdayKeys[(date.getDay() + 6) % 7]),
      date: date.toLocaleDateString("en-CA"),
      active: readingDays.includes(
        date.toLocaleDateString("en-CA")
      ),
    };
  });

  const readToday = readingDays.includes(
    today.toLocaleDateString("en-CA")
  );

  const nextMilestone = [10, 25, 50, 100, 250, uniqueSongs.length]
    .find((milestone) => milestone > knownCount) ?? uniqueSongs.length;
  const remainingToMilestone = Math.max(
    0,
    nextMilestone - knownCount
  );

  const themes = [
    { id: "light", label: t("Light"), icon: Sun },
    { id: "dark", label: t("Dark"), icon: Moon },
    { id: "amoled", label: t("AMOLED"), icon: Eclipse },
  ];

  const selectedLanguageLabel = appLanguage === "ny"
    ? "Chichewa"
    : appLanguage === "tum"
      ? "Chitumbuka"
      : "English";
  const isAmoled = theme === "amoled";
  const recommendationHoverClass =
    theme === "light" ? "hover:bg-gray-50" : "hover:bg-white/[0.06]";

  const streakCardClass = isAmoled
    ? "border-[#31563A] bg-[#0B140E]"
    : "border-[#CBE0D2] bg-gradient-to-br from-[#F1F7F3] via-[#E6F1EA] to-[#D6E9DC]";

  // Open a recommended hymn.
  const handleOpenSong = (song) => {
    setSelectedSong(song);

    recordRecentlyOpened(song);
    recordReading();
  };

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

  useEffect(() => {
    if (selectedSong) {
      return registerBackHandler(() => {
        setSelectedSong(null);
        return true;
      });
    }

    if (streakExpanded) {
      return registerBackHandler(() => {
        setStreakExpanded(false);
        return true;
      });
    }

    return undefined;
  }, [selectedSong, streakExpanded, registerBackHandler]);

  return (
    <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-6 pb-8 lg:pr-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">

      {/* PROFILE HEADER */}
      <section className="lg:col-span-2">
        <p className="text-sm font-medium text-[#245C45]">
          {t("YOUR SPACE")}
        </p>

        <h1 className="mt-1 text-3xl font-bold text-gray-900">
          {t("Profile")}
        </h1>

        <p className="mt-1 text-gray-500">
          {t("Your hymn journey and reading progress.")}
        </p>
      </section>

      {/* CURRENT STREAK */}
      <motion.button
        type="button"
        onClick={() => setStreakExpanded((value) => !value)}
        whileTap={{ scale: 0.985 }}
        className={`relative w-full overflow-hidden rounded-[28px] border p-5 text-left shadow-[0_16px_40px_-24px_rgba(36,92,69,0.55)] lg:col-start-1 lg:row-start-2 lg:self-start ${streakCardClass}`}
        aria-expanded={streakExpanded}
      >
        <div className={`absolute -right-10 -top-12 size-36 rounded-full border-[18px] ${isAmoled ? "border-[#8BC5A0]/10" : "border-white/35"}`} />
        <div className="relative flex items-center gap-4">
          <motion.div
            animate={streakExpanded ? { rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-[#245C45] text-[#FFF3C4] shadow-[0_10px_24px_-10px_rgba(36,92,69,0.8)]"
          >
            <Flame size={34} fill="currentColor" />
          </motion.div>

          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold uppercase tracking-[0.18em] ${isAmoled ? "text-[#A3B9A9]" : "text-[#5C7567]"}`}>
              {t("Reading streak")}
            </p>
            <div className="mt-1 flex items-end gap-2">
              <motion.span
                key={getCurrentStreak()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-5xl font-black leading-none ${isAmoled ? "text-[#D9F2DF]" : "text-[#173D30]"}`}
              >
                {getCurrentStreak()}
              </motion.span>
              <span className={`pb-1 text-sm font-bold ${isAmoled ? "text-[#A3B9A9]" : "text-[#4E6657]"}`}>
                {t(getCurrentStreak() === 1 ? "day" : "days")}
              </span>
            </div>
          </div>

          <span
            className={`flex size-10 shrink-0 self-center items-center justify-center rounded-full border shadow-sm ${
              isAmoled
                ? "border-[#31563A] bg-[#111813] text-[#A9D6B5]"
                : "border-[#BCD2C3] bg-white/65 text-[#245C45]"
            }`}
            aria-hidden="true"
          >
            <ChevronDown
              size={20}
              className={`transition-transform ${streakExpanded ? "rotate-180" : ""}`}
            />
          </span>
        </div>

        <AnimatePresence initial={false}>
          {streakExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              className={`relative mt-4 overflow-hidden border-t pt-4 ${isAmoled ? "border-[#31563A]" : "border-[#BBD2C3]"}`}
            >
              <p className={`text-sm font-semibold ${isAmoled ? "text-[#D9F2DF]" : "text-[#173D30]"}`}>
                {readToday
                  ? t("You're all set for today. Come back tomorrow to keep it going.")
                  : getCurrentStreak() > 0
                    ? t("Keep the rhythm going. Open a hymn today.")
                    : t("Start today with any hymn and build your streak.")}
              </p>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <div key={day.date} className="text-center">
                    <motion.div
                      whileHover={{ y: -2 }}
                      title={day.fullLabel}
                      className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                        day.active
                          ? "bg-[#245C45] text-white"
                          : isAmoled
                            ? "border border-[#31563A] bg-[#111813] text-[#91AA98]"
                            : "border border-[#BBD2C3] bg-white/55 text-[#789083]"
                      }`}
                    >
                      {day.label}
                    </motion.div>
                  </div>
                ))}
              </div>

              <div className={`mt-5 rounded-2xl p-4 ${isAmoled ? "bg-[#111813]" : "bg-white/55"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-[0.16em] ${isAmoled ? "text-[#A3B9A9]" : "text-[#5C7567]"}`}>
                      {t("Hymns learned")}
                    </p>
                    <p className={`mt-1 text-sm font-bold ${isAmoled ? "text-[#D9F2DF]" : "text-[#173D30]"}`}>
                      {t("{known} of {total} known", { known: knownCount, total: uniqueSongs.length })}
                    </p>
                  </div>
                  <span className={`text-2xl font-black ${isAmoled ? "text-[#A9D6B5]" : "text-[#245C45]"}`}>
                    {percentage}%
                  </span>
                </div>
                <div className={`mt-3 h-2.5 overflow-hidden rounded-full ${isAmoled ? "bg-[#263B2C]" : "bg-[#C8DCD0]"}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-[#245C45]"
                  />
                </div>
                <p className={`mt-2 text-xs font-semibold ${isAmoled ? "text-[#A3B9A9]" : "text-[#5C7567]"}`}>
                  {remainingToMilestone > 0
                    ? t("{remaining} left · Next milestone: {milestone} hymns", {
                        remaining: uniqueSongs.length - knownCount,
                        milestone: nextMilestone,
                      })
                    : t("All songs learned — exceptional progress!")}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* RECOMMENDATIONS */}
      <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm lg:col-start-2 lg:row-start-2">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-bold text-gray-900">
              {t("Recommended for you")}
            </h2>

            <p className="text-sm text-gray-500">
              {t("Discover songs you haven't marked as known.")}
            </p>
          </div>

          {recommendationPool.length > 5 && (
            <motion.button
              type="button"
              onClick={() => setRecommendationOffset((offset) =>
                (offset + 5) % recommendationPool.length
              )}
              whileTap={{ rotate: 120, scale: 0.88 }}
              aria-label={t("Shuffle recommendations")}
              title={t("Shuffle recommendations")}
              className={`flex size-10 shrink-0 items-center justify-center rounded-full transition ${
                isAmoled
                  ? "bg-[#173524] text-[#D9F2DF] hover:bg-[#1B3F2B]"
                  : "bg-[#E1EEE5] text-[#245C45] hover:bg-[#CFE1D4]"
              }`}
            >
              <Shuffle size={18} />
            </motion.button>
          )}
        </div>

        {recommendations.length ? (
          <div className="recommended-song-list divide-y divide-gray-100">
            {recommendations.map((song) => (
              <button
                key={getSongKey(song)}
                type="button"
                onClick={() => handleOpenSong(song)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors ${recommendationHoverClass}`}
              >
                <div className="min-w-0">
                  {(() => {
                    const title = splitSongTitle(song.title);
                    const metadata = [
                      t(formatLanguage(song.language)),
                      t(formatCategory(song.category)),
                      title.key ? t("Key {key}", { key: title.key }) : "",
                    ].filter(Boolean);
                    return (
                      <>
                        <p className="truncate font-semibold text-gray-800">
                          {title.localTitle}
                        </p>
                        {title.englishTitle && (
                          <p className="mt-0.5 truncate text-xs font-medium text-gray-500">
                            {title.englishTitle}
                          </p>
                        )}
                        {metadata.length > 0 && (
                          <p className="mt-1 text-xs text-gray-400">
                            {metadata.join(" · ")}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>

                <ChevronRight
                  size={19}
                  className="shrink-0 text-gray-400"
                />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            {t("You've marked every song as known. Excellent progress!")}
          </p>
        )}
      </section>

      {/* APPEARANCE */}
      <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm lg:hidden">
        <h2 className="font-bold text-gray-900">
          {t("Appearance")}
        </h2>

        <p className="mb-4 mt-1 text-sm text-gray-500">
          {t("Choose how your hymnbook looks.")}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {themes.map((item) => {
            const Icon = item.icon;
            const active = theme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-3 transition ${
                  active
                    ? isAmoled
                      ? "border-[#31563A] bg-[#173524] text-[#D9F2DF]"
                      : "border-[#245C45] bg-[#E1EEE5] text-[#245C45]"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                <Icon size={22} />

                <span className="text-xs font-semibold">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* LANGUAGE */}
      <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm lg:hidden">
        <h2 className="font-bold text-gray-900">{t("Language")}</h2>
        <p className="mb-4 mt-1 text-sm text-gray-500">
          {t("Choose your app language.")}
        </p>

        <div
          ref={languagePickerRef}
          className={`relative ${languageMenuOpen ? "z-[60]" : ""}`}
          data-swipe-ignore
        >
          <button
            ref={languageTriggerRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={languageMenuOpen}
            aria-controls="app-language-options"
            onClick={() => setLanguageMenuOpen((open) => !open)}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left text-sm font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245C45]/30 ${
              theme === "light"
                ? "border-[#A9C3B0] bg-white text-[#173D30] hover:border-[#789B83]"
                : isAmoled
                  ? "border-[#31563A] bg-[#111813] text-[#D9F2DF] hover:border-[#568365]"
                  : "border-[#35463B] bg-[#1C2922] text-[#F3F7F3] hover:border-[#568365]"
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
              id="app-language-options"
              role="listbox"
              aria-label={t("Choose your app language.")}
              className={`absolute inset-x-0 bottom-full z-[70] mb-2 overflow-hidden rounded-2xl border p-1 shadow-[0_16px_42px_rgba(23,61,48,0.2)] ${
                theme === "light"
                  ? "border-[#B7CCBC] bg-white"
                  : isAmoled
                    ? "border-[#31563A] bg-[#111813]"
                    : "border-[#35463B] bg-[#1C2922]"
              }`}
            >
              {[
                { value: "en", label: "English" },
                { value: "ny", label: "Chichewa" },
                { value: "tum", label: "Chitumbuka" },
              ].map((option) => {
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
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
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

      {/* COMPACT HYMN READER */}
      <CompactHymnReader
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
      />

    </div>
  );
}
