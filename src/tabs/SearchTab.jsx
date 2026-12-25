
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  Search,
  X,
  ChevronRight,
  SlidersHorizontal,
  Clock3,
  Trash2,
  ArrowUpRight,
} from "lucide-react";

import { songs } from "../data/songs";

import { recordRecentlyOpened } from "../utils/recentSongs";

import { H1, Subtitle } from "../components/TextSizes";
import CompactHymnReader from "../components/CompactHymnReader";
import { useBackNavigation } from "../context/BackNavigationContext";
import { useSongLibrary } from "../context/SongLibraryContext";
import {
  formatCategory,
  formatLanguage,
  splitSongTitle,
} from "../utils/songTitle";

const RECENT_SEARCH_KEY = "hymnbook-recent-searches";

export default function SearchTab() {
  const [query, setQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [selectedSong, setSelectedSong] = useState(null);
  const [visibleLimit, setVisibleLimit] = useState(100);
  const { registerBackHandler } = useBackNavigation();

  const [searchFocused, setSearchFocused] = useState(false);
  const { t, recordReading } = useSongLibrary();

  // Load recent searches.
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCH_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Get all actual songs from the catalogue.
  const allSongs = useMemo(() => {
    if (!Array.isArray(songs)) return [];

    return songs.flatMap((group) => {
      const language = group.language?.trim();

      return Object.entries(group.categories || {}).flatMap(
        ([category, categorySongs]) => {
          if (!Array.isArray(categorySongs)) return [];

          return categorySongs.map((song) => {
            const normalizedSong = {
              ...song,
              language: song.language || language,
              category: song.category || category,
            };

            const verses = Array.isArray(normalizedSong.verses)
              ? normalizedSong.verses
                  .map((verse) =>
                    typeof verse === "string"
                      ? verse
                      : verse?.lyrics || ""
                  )
                  .join(" ")
              : "";

            return {
              ...normalizedSong,
              searchText: [
                normalizedSong.title,
                normalizedSong.id,
                normalizedSong.no,
                normalizedSong.number,
                normalizedSong.category,
                normalizedSong.language,
                normalizedSong.chorus,
                verses,
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase(),
            };
          });
        }
      );
    });
  }, []);

  // Get song number.
  const getSongNumber = (song) => {
    return song.no ?? song.number ?? song.id;
  };

  // Convert song number to a sortable numeric value.
  const getNumericNumber = (song) => {
    const value = Number(getSongNumber(song));

    return Number.isFinite(value) ? value : Infinity;
  };

  // Sort catalogue in ascending song-number order.
  const sortedSongs = useMemo(() => {
    return [...allSongs].sort((a, b) => {
      const numberA = getNumericNumber(a);
      const numberB = getNumericNumber(b);

      if (numberA !== numberB) {
        return numberA - numberB;
      }

      return String(a.title || "").localeCompare(
        String(b.title || "")
      );
    });
  }, [allSongs]);

  // Available languages.
  const languages = useMemo(() => {
    return [
      "All",
      ...new Set(
        sortedSongs
          .map((song) => song.language)
          .filter(Boolean)
      ),
    ];
  }, [sortedSongs]);

  // Filter and search songs.
  const filteredSongs = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return sortedSongs.filter((song) => {
      const matchesLanguage =
        selectedLanguage === "All" ||
        song.language?.toLowerCase() ===
          selectedLanguage.toLowerCase();

      const matchesQuery =
        !searchTerm ||
        song.searchText.includes(searchTerm);

      return matchesLanguage && matchesQuery;
    });
  }, [sortedSongs, query, selectedLanguage]);

  // Save a search term to recent searches.
  const saveRecentSearch = (term) => {
    const cleanTerm = term.trim();

    if (!cleanTerm) return;

    setRecentSearches((current) => {
      const updated = [
        cleanTerm,
        ...current.filter(
          (item) =>
            item.toLowerCase() !== cleanTerm.toLowerCase()
        ),
      ].slice(0, 10);

      try {
        localStorage.setItem(
          RECENT_SEARCH_KEY,
          JSON.stringify(updated)
        );
      } catch (error) {
        console.error("Could not save recent searches:", error);
      }

      return updated;
    });
  };

  // Clear search history.
  const clearRecentSearches = () => {
    setRecentSearches([]);

    try {
      localStorage.removeItem(RECENT_SEARCH_KEY);
    } catch (error) {
      console.error("Could not clear recent searches:", error);
    }
  };

  // Select a previous search.
  const selectRecentSearch = (term) => {
    setQuery(term);
    setSearchFocused(false);
  };

  // Open song details.
  const openSong = (song) => {
    if (query.trim()) {
      saveRecentSearch(query);
    }

    const selected = {
      ...song,
      language: song.language,
      category: song.category,
    };

    setSelectedSong(selected);
    setSearchFocused(false);

    recordRecentlyOpened(selected);
    recordReading();
  };

  const closeSong = () => {
    setSelectedSong(null);
  };

  useEffect(() => {
    if (!selectedSong) return undefined;

    return registerBackHandler(() => {
      setSelectedSong(null);
      return true;
    });
  }, [selectedSong, registerBackHandler]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-28">

      {/* Header */}
      <header>
        <H1>{t("Search Songs")}</H1>

        <Subtitle>
          {t("Find songs quickly from your hymnbook collection.")}
        </Subtitle>
      </header>

      {/* Search bar */}
      <motion.div
        animate={searchFocused
          ? { y: -2, scale: 1.01 }
          : { y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="relative"
      >

        <motion.div
          animate={searchFocused
            ? { scale: 1.08, rotate: -4 }
            : { scale: 1, rotate: 0 }}
          className="absolute left-4 top-1/2 z-10 -translate-y-1/2"
        >
          <Search size={21} className="text-[#245C45]" />
        </motion.div>

        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisibleLimit(100);
          }}
          onFocus={() => setSearchFocused(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              saveRecentSearch(query);
              setSearchFocused(false);
            }

            if (event.key === "Escape") {
              setSearchFocused(false);
            }
          }}
          placeholder={t("Search title, number, lyrics or category...")}
          className="w-full rounded-[22px] border border-[#CFE0D4] bg-white py-[18px] pl-12 pr-12 text-sm font-medium text-gray-800 shadow-[0_12px_35px_-24px_rgba(36,92,69,0.65)] outline-none transition placeholder:text-gray-400 focus:border-[#245C45] focus:ring-4 focus:ring-[#245C45]/10"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("Clear search input")}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        )}

        {/* Recent searches dropdown */}
        <AnimatePresence>
          {searchFocused && !query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-[22px] border border-[#CFE0D4] bg-white shadow-[0_18px_45px_-20px_rgba(36,92,69,0.45)]"
          >

            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">

              <div className="flex items-center gap-2">
                <Clock3 size={16} className="text-[#245C45]" />

                <span className="text-sm font-semibold text-gray-700">
                  {t("Recent searches")}
                </span>
              </div>

              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clearRecentSearches}
                  className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600"
                >
                  <Trash2 size={13} />
                  {t("Clear")}
                </button>
              )}

            </div>

            {recentSearches.length === 0 ? (
              <div className="px-4 py-7 text-center">

                <Search
                  size={25}
                  className="mx-auto mb-2 text-gray-300"
                />

                <p className="text-sm text-gray-500">
                  {t("No recent searches yet.")}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {t("Your previous searches will appear here.")}
                </p>

              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto p-2">

                {recentSearches.map((term, index) => (
                  <button
                    key={`${term}-${index}`}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectRecentSearch(term)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-gray-50"
                  >

                    <Clock3
                      size={16}
                      className="shrink-0 text-gray-400"
                    />

                    <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                      {term}
                    </span>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-gray-400"
                    />

                  </button>
                ))}

                {filteredSongs.length > visibleLimit && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleLimit((limit) => limit + 100)
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-white py-3 text-sm font-semibold text-[#245C45] transition hover:bg-[#E1EEE5]"
                  >
                    {t("Show more ({count} remaining)", {
                      count: filteredSongs.length - visibleLimit,
                    })}
                  </button>
                )}
              </div>
            )}
          </motion.div>
          )}
        </AnimatePresence>

      </motion.div>

      {/* Language filters */}
      <section>

        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-600">
          <SlidersHorizontal size={16} />
          {t("Filter by language")}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">

          {languages.map((language) => (
            <button
              key={language}
              type="button"
              onClick={() => {
                setSelectedLanguage(language);
                setVisibleLimit(100);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedLanguage === language
                  ? "bg-[#245C45] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-[#E1EEE5]"
              }`}
            >
              {language === "All"
                ? t("All")
                : language.charAt(0).toUpperCase() + language.slice(1)}
            </button>
          ))}

        </div>

      </section>

      {/* Search results */}
      <section>

        <div className="mb-4 flex items-center justify-between">

          <div>
            <h2 className="font-bold text-gray-900">
              {t(query ? "Search Results" : "All Songs")}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {t("{count} {unit} found", {
                count: filteredSongs.length,
                unit: t(filteredSongs.length === 1 ? "song" : "songs"),
              })}
            </p>
          </div>

          {(query || selectedLanguage !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedLanguage("All");
                setVisibleLimit(100);
              }}
              className="text-xs font-semibold text-[#245C45]"
            >
              {t("Reset filters")}
            </button>
          )}

        </div>

        {filteredSongs.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">

            <Search
              size={38}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="font-semibold text-gray-800">
              {t("No songs found")}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {t("Try another song title, number or keyword.")}
            </p>

          </div>
        ) : (
          <div className="space-y-3">

            {filteredSongs.slice(0, visibleLimit).map((song) => {
              const title = splitSongTitle(song.title);
              const languageLabel = t(formatLanguage(song.language));
              const categoryLabel = t(formatCategory(song.category));
              const languageCode =
                {
                  chichewa: "CHE",
                  chitumbuka: "TUM",
                }[song.language?.toLowerCase()] ||
                languageLabel.slice(0, 3).toUpperCase();

              return (
              <motion.button
                key={`${song.language}-${song.id}`}
                type="button"
                onClick={() => openSong(song)}
                whileTap={{ scale: 0.99 }}
                className="flex w-full items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 text-left transition hover:border-[#B5D3BD] hover:shadow-sm"
              >

                <div
                  aria-label={t("Song {number}, {language}", {
                    number: getSongNumber(song),
                    language: languageLabel,
                  })}
                  className={`relative flex size-12 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl font-bold ${
                    song.language?.toLowerCase() === "chitumbuka"
                      ? "bg-[#E8E4F4] text-[#59447A]"
                      : "bg-[#E1EEE5] text-[#245C45]"
                  }`}
                >
                  <span className="text-sm leading-none">
                    {getSongNumber(song)}
                  </span>
                  <span className="mt-1 max-w-full truncate px-1 text-[7px] font-extrabold uppercase tracking-[0.08em] opacity-75">
                    {languageCode}
                  </span>
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="truncate font-bold text-gray-800">
                    {title.localTitle}
                  </h3>

                  {title.englishTitle && (
                    <p className="mt-0.5 truncate text-xs font-medium text-gray-500">
                      {title.englishTitle}
                    </p>
                  )}

                  <p className="mt-1 truncate text-xs text-gray-500">
                    {[categoryLabel, languageLabel].filter(Boolean).join(" · ")}
                    {title.key
                      ? ` · ${t("Key {key}", { key: title.key })}`
                      : ""}
                  </p>

                </div>

                <ChevronRight
                  size={20}
                  className="shrink-0 text-gray-400"
                />

              </motion.button>
              );
            })}

          </div>
        )}

      </section>

      {/* COMPACT HYMN READER */}
      <CompactHymnReader
        song={selectedSong}
        onClose={closeSong}
      />

    </div>
  );
}
