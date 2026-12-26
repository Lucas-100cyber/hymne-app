
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  ChevronLeft,
  ChevronRight,
  Music2,
  BookOpen,
  Check,
} from "lucide-react";

import { songs } from "../data/songs";
import {
  useSongLibrary,
  getSongKey,
} from "../context/SongLibraryContext";

import { recordRecentlyOpened } from "../utils/recentSongs";

import { H1, Subtitle } from "./TextSizes";
import CompactHymnReader from "./CompactHymnReader";
import CategoryGrid from "./CategoryGrid";
import { useBackNavigation } from "../context/BackNavigationContext";
import { splitSongTitle } from "../utils/songTitle";

function formatCategory(category) {
  return category
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getSongNumber(song) {
  return song.no ?? song.number ?? song.id;
}

export default function LanguageSongs({ language }) {
  const {
    isKnown,
    recordReading,
    t,
  } = useSongLibrary();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSong, setSelectedSong] = useState(null);
  const { registerBackHandler } = useBackNavigation();
  const languageGroup = songs.find(
    (group) =>
      group.language?.trim().toLowerCase() === language.toLowerCase()
  );

  const categories = Object.entries(languageGroup?.categories || {});

  const handleBack = () => {
    if (selectedSong) {
      setSelectedSong(null);
    } else {
      setSelectedCategory(null);
    }
  };

  const handleSongSelect = (song) => {
    const selected = {
      ...song,
      language: language.toLowerCase(),
      category: selectedCategory,
    };

    recordRecentlyOpened(selected);
    recordReading();

    setSelectedSong(selected);
  };

  const closeSongDetails = () => {
    setSelectedSong(null);
  };

  useEffect(() => {
    return registerBackHandler(() => {
      if (selectedSong) {
        setSelectedSong(null);
        return true;
      }

      if (selectedCategory) {
        setSelectedCategory(null);
        return true;
      }

      return false;
    });
  }, [selectedCategory, selectedSong, registerBackHandler]);

  return (
    <div className="space-y-6 pb-6">

      {/* CATEGORY VIEW */}

      <AnimatePresence mode="wait" initial={false}>
        {!selectedCategory && !selectedSong && (
        <motion.section
          key="categories"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10, scale: 0.99 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-6">
            <H1>{t("Categories")}</H1>
            <Subtitle>
              {t("Explore {language} songs by category", {
                language: t(language === "chichewa" ? "Chichewa" : "Chitumbuka"),
              })}
            </Subtitle>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center">
              <BookOpen
                size={36}
                className="mx-auto mb-3 text-gray-300"
              />
              <p className="font-medium text-gray-600">
                {t("No categories available.")}
              </p>
            </div>
          ) : (
            <CategoryGrid
              categories={categories}
              onSelect={setSelectedCategory}
            />
          )}
        </motion.section>
        )}
      </AnimatePresence>

      {/* SONG LIST */}

      <AnimatePresence mode="wait" initial={false}>
        {selectedCategory && !selectedSong && (
        <motion.section
          key={`category-${selectedCategory}`}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16, scale: 0.99 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            onClick={handleBack}
            className="
              mb-5 flex items-center gap-2
              text-sm font-semibold text-[#245C45]
              transition hover:gap-3
            "
          >
            <ChevronLeft size={20} />
            {t("All categories")}
          </button>

          <div className="mb-6">
            <H1>{t(formatCategory(selectedCategory))}</H1>
            <Subtitle>
              {t("{count} songs available", {
                count: languageGroup?.categories?.[selectedCategory]?.length || 0,
              })}
            </Subtitle>
          </div>

          <div className="song-card-grid">
            {(languageGroup?.categories?.[selectedCategory] || []).map(
              (song) => {
                const songWithLanguage = {
                  ...song,
                  language: language.toLowerCase(),
                };

                const known = isKnown(songWithLanguage);
                const title = splitSongTitle(song.title);

                return (
                  <button
                    key={getSongKey(songWithLanguage)}
                    type="button"
                    onClick={() => handleSongSelect(song)}
                    className="
                      flex w-full items-center gap-4
                      rounded-2xl border border-gray-100
                      bg-white p-4 text-left transition
                      hover:border-[#B5D3BD] hover:shadow-sm
                      active:scale-[0.99]
                    "
                  >
                    <div className="
                      flex size-12 shrink-0 items-center
                      justify-center rounded-xl
                      bg-[#E1EEE5] text-[#245C45]
                    ">
                      <Music2 size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-bold capitalize text-gray-800">
                        {title.localTitle}
                      </h3>

                      {title.englishTitle && (
                        <p className="mt-0.5 truncate text-xs font-medium text-gray-500">
                          {title.englishTitle}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-500">
                        {t("Song No. {number}", { number: getSongNumber(song) })}
                        {title.key ? ` · Key ${title.key}` : ""}
                      </p>
                    </div>

                    {known && (
                      <Check size={18} className="shrink-0 text-[#245C45]" />
                    )}

                    <ChevronRight size={20} className="shrink-0 text-gray-400" />
                  </button>
                );
              }
            )}
          </div>
        </motion.section>
        )}
      </AnimatePresence>

      

      {/* COMPACT HYMN READER */}
      <CompactHymnReader
        song={selectedSong}
        onClose={closeSongDetails}
      />

    </div>
  );
}
