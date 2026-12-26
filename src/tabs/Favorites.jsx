
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Heart,
  Music2,
  ChevronRight,
  Trash2,
} from "lucide-react";

import { useSongLibrary, getSongKey } from "../context/SongLibraryContext";
import ConfirmModal from "../components/ComfirmModal";
import CompactHymnReader from "../components/CompactHymnReader";
import { recordRecentlyOpened } from "../utils/recentSongs";
import { useBackNavigation } from "../context/BackNavigationContext";
import { splitSongTitle } from "../utils/songTitle";
export default function Favorites() {
  const { favorites, toggleFavorite, clearFavorites, recordReading, t, theme } =
    useSongLibrary();

  const [selectedSong, setSelectedSong] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const { registerBackHandler } = useBackNavigation();

  const askConfirmation = (details, action) => {
    setConfirmation({
      ...details,
      action,
    });
  };

  const handleRemove = (song) => {
    askConfirmation(
      {
        title: t("Remove favorite?"),
        message: t('Remove "{title}" from your favorites?', {
          title: song.title,
        }),
        confirmText: t("Remove"),
      },
      () => {
        toggleFavorite(song);

        if (getSongKey(selectedSong || {}) === getSongKey(song)) {
          setSelectedSong(null);
        }
      }
    );
  };

  const handleClear = () => {
    if (!favorites.length) return;

    askConfirmation(
      {
        title: t("Clear favorites?"),
        message: t("This will remove every song from your favorites."),
        confirmText: t("Clear all"),
      },
      () => {
        clearFavorites();
        setSelectedSong(null);
      }
    );
  };

  const openSong = (song) => {
    setSelectedSong(song);
    recordRecentlyOpened(song);
    recordReading();
  };

  useEffect(() => {
    if (!selectedSong) return undefined;

    return registerBackHandler(() => {
      setSelectedSong(null);
      return true;
    });
  }, [selectedSong, registerBackHandler]);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-6 pb-28 lg:px-0 lg:py-0 lg:pb-0">
      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("Favorite Songs")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t("Your personally saved songs.")}
          </p>
        </div>

        {favorites.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-500 hover:bg-red-100"
          >
            <Trash2 size={16} />
            {t("Clear all")}
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-[28px] border border-gray-100 bg-white px-5 py-8 text-center shadow-sm"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className={`mx-auto mb-5 flex size-16 items-center justify-center rounded-full ${
              theme === "light"
                ? "bg-[#FDEBEC] text-[#D84B4B]"
                : "bg-[#3A2427] text-[#E68A8A]"
            }`}
          >
            <Heart size={32} fill="currentColor" />
          </motion.div>
          <h2 className="text-xl font-bold text-gray-900">
            {t("Build your favorite collection")}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {t("Save hymns for quick access whenever you want to sing or read them again.")}
          </p>

          <div className="mx-auto mt-6 grid max-w-md gap-3 text-left">
            {[
              ["1", t("Find a hymn"), t("Browse a category or use Search.")],
              ["2", t("Open the reader"), t("Tap a hymn to open the full lyrics.")],
              ["3", t("Tap the heart"), t("The hymn will appear here automatically.")],
            ].map(([step, title, text]) => (
              <motion.div
                key={step}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#245C45] text-sm font-bold text-white">
                  {step}
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-800">{title}</p>
                  <p className="text-xs text-gray-500">{text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className="song-card-grid">
          {favorites.map((song) => {
            const key = getSongKey(song);
            const title = splitSongTitle(song.title);

            return (
              <div
                key={key}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex items-center gap-3 p-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E1EEE5] text-[#245C45]">
                    <Music2 size={20} />
                  </div>

                  <button
                    type="button"
                    onClick={() => openSong(song)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="line-clamp-2 font-semibold text-gray-900">
                      {title.localTitle}
                    </h3>
                    {title.englishTitle && (
                      <p className="mt-0.5 truncate text-xs font-medium text-gray-500">
                        {title.englishTitle}
                      </p>
                    )}
                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {song.language
                        ? song.language.charAt(0).toUpperCase() + song.language.slice(1)
                        : t("Song")}
                      {title.key ? ` · Key ${title.key}` : ""}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemove(song)}
                    aria-label={t("Remove favorite")}
                    className="rounded-xl p-2 text-red-400 hover:bg-red-50"
                  >
                    <Heart size={19} fill="currentColor" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openSong(song)}
                    aria-label={t("Open in hymn reader")}
                    className="rounded-xl p-2 text-gray-500 hover:bg-gray-100"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmation)}
        title={confirmation?.title}
        message={confirmation?.message}
        confirmText={confirmation?.confirmText || t("Confirm")}
        cancelText={t("Cancel")}
        onCancel={() => setConfirmation(null)}
        onConfirm={() => {
          confirmation?.action?.();
          setConfirmation(null);
        }}
      />
      <CompactHymnReader
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
      />
    </div>
  );
}
