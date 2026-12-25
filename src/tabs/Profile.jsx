
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  Moon,
  Sun,
  Circle,
  Flame,
  ChevronRight,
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
import { splitSongTitle } from "../utils/songTitle";

export default function Profile() {
  const {
    theme,
    setTheme,
    knownSongs,
    readingDays,
    getCurrentStreak,
    recordReading,
  } = useSongLibrary();

  const [selectedSong, setSelectedSong] = useState(null);
  const [streakExpanded, setStreakExpanded] = useState(false);
  const [recommendationOffset, setRecommendationOffset] = useState(0);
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

  const percentage = uniqueSongs.length
    ? Math.round((knownCount / uniqueSongs.length) * 100)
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
      label: date.toLocaleDateString("en", {
        weekday: "short",
      }),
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
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "amoled", label: "AMOLED", icon: Circle },
  ];

  // Open a recommended hymn.
  const handleOpenSong = (song) => {
    setSelectedSong(song);

    recordRecentlyOpened(song);
    recordReading();
  };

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
    <div className="space-y-6 pb-8">

      {/* PROFILE HEADER */}
      <section>
        <p className="text-sm font-medium text-[#245C45]">
          YOUR SPACE
        </p>

        <h1 className="mt-1 text-3xl font-bold text-gray-900">
          Profile
        </h1>

        <p className="mt-1 text-gray-500">
          Your hymn journey and reading progress.
        </p>
      </section>

      {/* CURRENT STREAK */}
      <motion.button
        type="button"
        onClick={() => setStreakExpanded((value) => !value)}
        whileTap={{ scale: 0.985 }}
        className="relative w-full overflow-hidden rounded-[28px] border border-[#CBE0D2] bg-gradient-to-br from-[#F1F7F3] via-[#E6F1EA] to-[#D6E9DC] p-5 text-left shadow-[0_16px_40px_-24px_rgba(36,92,69,0.55)]"
        aria-expanded={streakExpanded}
      >
        <div className="absolute -right-10 -top-12 size-36 rounded-full border-[18px] border-white/35" />
        <div className="relative flex items-center gap-4">
          <motion.div
            animate={streakExpanded ? { rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-[#245C45] text-[#FFF3C4] shadow-[0_10px_24px_-10px_rgba(36,92,69,0.8)]"
          >
            <Flame size={34} fill="currentColor" />
          </motion.div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5C7567]">
              Reading streak
            </p>
            <div className="mt-1 flex items-end gap-2">
              <motion.span
                key={getCurrentStreak()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-black leading-none text-[#173D30]"
              >
                {getCurrentStreak()}
              </motion.span>
              <span className="pb-1 text-sm font-bold text-[#4E6657]">
                {getCurrentStreak() === 1 ? "day" : "days"}
              </span>
            </div>
          </div>

          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#BCD2C3] bg-white/65 text-[#245C45] shadow-sm"
            aria-hidden="true"
          >
            <ChevronRight
              size={20}
              className={`transition-transform ${streakExpanded ? "rotate-90" : ""}`}
            />
          </span>
        </div>

        <AnimatePresence initial={false}>
          {streakExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              className="relative mt-4 overflow-hidden border-t border-[#BBD2C3] pt-4"
            >
              <p className="text-sm font-semibold text-[#173D30]">
                {readToday
                  ? "You're all set for today. Come back tomorrow to keep it going."
                  : getCurrentStreak() > 0
                    ? "Keep the rhythm going. Open a hymn today."
                    : "Start today with any hymn and build your streak."}
              </p>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <div key={day.date} className="text-center">
                    <motion.div
                      whileHover={{ y: -2 }}
                      className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                        day.active
                          ? "bg-[#245C45] text-white"
                          : "border border-[#BBD2C3] bg-white/55 text-[#789083]"
                      }`}
                    >
                      {day.label.slice(0, 1)}
                    </motion.div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl bg-white/55 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C7567]">
                      Hymns learned
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#173D30]">
                      {knownCount} of {uniqueSongs.length} known
                    </p>
                  </div>
                  <span className="text-2xl font-black text-[#245C45]">
                    {percentage}%
                  </span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#C8DCD0]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-[#245C45]"
                  />
                </div>
                <p className="mt-2 text-xs font-semibold text-[#5C7567]">
                  {remainingToMilestone > 0
                    ? `${uniqueSongs.length - knownCount} left · Next milestone: ${nextMilestone} hymns`
                    : "All songs learned — exceptional progress!"}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* RECOMMENDATIONS */}
      <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-bold text-gray-900">
              Recommended for you
            </h2>

            <p className="text-sm text-gray-500">
              Discover songs you haven't marked as known.
            </p>
          </div>

          {recommendationPool.length > 5 && (
            <motion.button
              type="button"
              onClick={() => setRecommendationOffset((offset) =>
                (offset + 5) % recommendationPool.length
              )}
              whileTap={{ rotate: 120, scale: 0.88 }}
              aria-label="Shuffle recommendations"
              title="Shuffle recommendations"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E1EEE5] text-[#245C45] transition hover:bg-[#CFE1D4]"
            >
              <Shuffle size={18} />
            </motion.button>
          )}
        </div>

        {recommendations.length ? (
          <div className="divide-y divide-gray-100">
            {recommendations.map((song) => (
              <button
                key={getSongKey(song)}
                type="button"
                onClick={() => handleOpenSong(song)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-gray-50"
              >
                <div className="min-w-0">
                  {(() => {
                    const title = splitSongTitle(song.title);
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
                        <p className="mt-1 text-xs capitalize text-gray-400">
                          {song.language} · {song.category}
                          {title.key ? ` · Key ${title.key}` : ""}
                        </p>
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
            You've marked every song as known. Excellent progress!
          </p>
        )}
      </section>

      {/* APPEARANCE */}
      <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Appearance
        </h2>

        <p className="mb-4 mt-1 text-sm text-gray-500">
          Choose how your hymnbook looks.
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
                    ? "border-[#245C45] bg-[#E1EEE5] text-[#245C45]"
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

      {/* COMPACT HYMN READER */}
      <CompactHymnReader
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
      />

    </div>
  );
}
