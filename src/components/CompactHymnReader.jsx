import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  Minus,
  Plus,
  ArrowLeft,
  BookOpen,
  Check,
  Heart,
  ListPlus,
} from "lucide-react";

import { useSongLibrary, getSongKey } from "../context/SongLibraryContext";
import { useBackNavigation } from "../context/BackNavigationContext";
import {
  formatCategory,
  formatLanguage,
  splitSongTitle,
} from "../utils/songTitle";

function getSongNumber(song) {
  return song.no ?? song.number ?? song.id;
}

function getVerseText(verse) {
  if (typeof verse === "string") return verse;
  return verse?.lyrics ?? "";
}

export default function CompactHymnReader({ song, onClose }) {
  const {
    t,
    toggleFavorite,
    isFavorite,
    playlists,
    addToPlaylist,
    removeFromPlaylist,
    createPlaylist,
    isKnown,
    toggleKnown,
  } = useSongLibrary();

  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [playlistFeedback, setPlaylistFeedback] = useState(null);
  const [isHidden, setIsHidden] = useState(true);
  const [fontSize, setFontSize] = useState(34);
  const { registerBackHandler } = useBackNavigation();
  const lyricsRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: lyricsRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });
  const title = song ? splitSongTitle(song.title) : null;
  const metadata = song
    ? [
        t(formatLanguage(song.language)),
        t(formatCategory(song.category)),
        title?.key ? t("Key of {key}", { key: title.key }) : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const closeReader = () => {
    setShowPlaylistMenu(false);
    setNewPlaylistName("");
    setPlaylistFeedback(null);
    onClose();
  };

  useEffect(() => {
    if (!song) return undefined;

    return registerBackHandler(() => {
      if (showPlaylistMenu) {
        setShowPlaylistMenu(false);
        return true;
      }

      setShowPlaylistMenu(false);
      onClose();
      return true;
    });
  }, [song, showPlaylistMenu, registerBackHandler, onClose]);

  const handleAddToPlaylist = (playlistId) => {
    addToPlaylist(playlistId, song);
    setPlaylistFeedback(null);
  };

  const songIsInPlaylist = (playlist) => {
    const selectedKey = getSongKey(song);

    return playlist.songs?.some(
      (playlistSong) => getSongKey(playlistSong) === selectedKey
    );
  };

  const handleTogglePlaylist = (playlist) => {
    if (songIsInPlaylist(playlist)) {
      removeFromPlaylist(playlist.id, song);
      return;
    }

    handleAddToPlaylist(playlist.id);
  };

  const handleCreatePlaylist = (event) => {
    event.preventDefault();
    const name = newPlaylistName.trim();

    if (!name) return;

    if (
      playlists.some(
        (playlist) =>
          playlist.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
      ) ||
      !createPlaylist(name, song)
    ) {
      setPlaylistFeedback({
        key: "A playlist with that name already exists.",
      });
      return;
    }

    setNewPlaylistName("");
    setPlaylistFeedback({
      key: 'Created "{name}" and added this hymn.',
      values: { name },
    });
  };

  return (
    <AnimatePresence>
      {song && (
        <motion.div
          key={getSongKey(song)}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.035, y: 18 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: "#484744",
            color: "#828280",
            fontFamily:
              "Inter, --apple-system , BlinkMacSystemFont, sans-serif",
          }}
          className="
        fixed inset-0 z-[70]
        flex items-center justify-center
      "
          data-swipe-ignore
        >
          <motion.div
            className="fixed left-0 right-0 top-0 z-[90] h-[3px] origin-left bg-[#dfdfdd]"
            style={{ scaleX: smoothProgress }}
          />

          {/* Modal header */}
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.08,
              duration: 0.32,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed inset-x-0 top-0 z-[80] h-[96px] shrink-0 overflow-hidden bg-[#484744] flex items-center gap-3 px-0 pr-3"
          >
            <motion.button
              type="button"
              onClick={closeReader}
              aria-label={t("Close song details")}
              whileTap={{ scale: 0.82, x: -4 }}
              whileHover={{
                scale: 1.06,
                backgroundColor: "rgba(107,114,128,0.35)",
              }}
              className="h-[96px] shrink-0 p-4 hover:bg-gray-500"
            >
              <ArrowLeft
                style={{
                  color: "#e6e6e6",
                  cursor: "pointer",
                  width: "24px",
                  hieght: "24px",
                  strokeWidth: "4.2",
                }}
              />
            </motion.button>

            <span
              className="
          text-sm
          font-semibold
          bg-[#e6e6e6]
          rounded-lg
          text-[#484744]
          px-3 py-4 shrink-0 whitespace-nowrap
        "
            >
              {t("SONG  NO. {number}", { number: getSongNumber(song) })}
            </span>

            <div className="min-w-0 flex-1 h-[64px] overflow-hidden flex flex-col justify-center items-start">
              <h2
                style={{
                  color: "#e6e6e6",
                  fontSize: "17px",
                  fontWeight: "600",
                  letterSpacing: "-0.015em",
                }}
                className="w-full truncate"
              >
                {title?.localTitle}
              </h2>

              {title?.englishTitle && (
                <p className="w-full truncate text-xs font-medium text-[#b9b9b6]">
                  {title.englishTitle}
                </p>
              )}
              <p className="w-full truncate text-[11px] font-normal tracking-tight text-[#a6a6a4]">
                {metadata}
              </p>
            </div>
          </motion.div>

          <motion.div
            key="lyric-actions"
            initial={false}
            animate={
              isHidden
                ? { opacity: 0, y: 18, scale: 0.96 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className={`fixed inset-x-0 bottom-0 z-[85] h-[96px] items-center justify-around bg-[#484742] px-2 pb-3 shadow-[0_-18px_50px_rgba(30,30,30,0.35)] sm:px-3 ${
              isHidden ? "pointer-events-none hidden" : "flex"
            }`}
          >
            <div className="flex h-10 items-center rounded-full border border-white/15 bg-white/[0.06] px-1">
              <motion.button
                type="button"
                onClick={() => setFontSize((size) => Math.max(22, size - 2))}
                disabled={fontSize <= 22}
                whileTap={{ scale: 0.85 }}
                aria-label={t("Decrease lyric text size")}
                className="flex size-9 items-center justify-center rounded-full text-[#d7e5da] transition hover:bg-white/10 disabled:opacity-40"
              >
                <Minus size={15} />
                <span className="sr-only">{t("A minus")}</span>
              </motion.button>
              <span className="px-0.5 text-[10px] font-bold text-[#d7e5da]">
                A
              </span>
              <motion.button
                type="button"
                onClick={() => setFontSize((size) => Math.min(48, size + 2))}
                disabled={fontSize >= 48}
                whileTap={{ scale: 0.85 }}
                aria-label={t("Increase lyric text size")}
                className="flex size-9 items-center justify-center rounded-full text-[#d7e5da] transition hover:bg-white/10 disabled:opacity-40"
              >
                <Plus size={15} />
                <span className="sr-only">{t("A plus")}</span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              onClick={() => toggleFavorite(song)}
              aria-label={t("Toggle favorite")}
              whileTap={{ scale: 0.72, rotate: isFavorite(song) ? -12 : 12 }}
              animate={
                isFavorite(song)
                  ? { scale: [1, 1.28, 1], rotate: [0, -8, 0] }
                  : { scale: 1, rotate: 0 }
              }
              transition={{ duration: 0.32 }}
              className={`flex size-11 items-center justify-center rounded-full transition ${
                isFavorite(song)
                  ? "bg-rose-300/15 text-rose-300"
                  : "text-[#d4d4d1] hover:bg-white/10"
              }`}
            >
              <Heart
                size={27}
                fill={isFavorite(song) ? "currentColor" : "none"}
              />
            </motion.button>

            <div className="relative h-11">
              <motion.button
                type="button"
                onClick={() => setShowPlaylistMenu((value) => !value)}
                aria-label={t("Add to playlist")}
                whileTap={{ scale: 0.82, rotate: 8 }}
                animate={
                  showPlaylistMenu
                    ? { rotate: 45, scale: 1.08 }
                    : { rotate: 0, scale: 1 }
                }
                className="rounded-full border border-white/15 bg-white/[0.07] p-2 text-[#d7e5da] transition hover:bg-white/15"
              >
                <ListPlus size={30} />
              </motion.button>

              <AnimatePresence>
                {showPlaylistMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.94 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    role="dialog"
                    aria-label={t("Add song to playlist")}
                    className="absolute bottom-full left-1/2 z-20 mb-3 flex max-h-[min(70vh,28rem)] w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#D5E3D8] bg-[#F7FAF7] text-[#173D30] shadow-[0_20px_60px_rgba(0,0,0,0.38)]"
                  >
                    <div className="flex shrink-0 items-center gap-3 border-b border-[#E1EAE3] bg-[#F7FAF7] px-4 py-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E1EEE5] text-[#245C45]">
                        <ListPlus size={20} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#173D30]">
                          {t("Add to playlist")}
                        </h3>
                        <p className="truncate text-xs text-[#718276]">
                          {t("Choose a collection for this hymn")}
                        </p>
                      </div>
                    </div>

                    {playlists.length === 0 ? (
                      <div className="shrink-0 px-4 py-5 text-center">
                        <p className="text-sm font-semibold text-[#344B3B]">
                          {t("No playlists yet")}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#718276]">
                          {t(
                            "Create a playlist in your Library, then save hymns here."
                          )}
                        </p>
                      </div>
                    ) : (
                      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
                        {playlists.map((playlist) => {
                          const alreadyAdded = songIsInPlaylist(playlist);

                          return (
                            <button
                              key={playlist.id}
                              type="button"
                              onClick={() => handleTogglePlaylist(playlist)}
                              aria-label={t(
                                alreadyAdded
                                  ? "Remove {title} from {name}"
                                  : "Add {title} to {name}",
                                { title: song.title, name: playlist.name }
                              )}
                              className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition ${
                                alreadyAdded
                                  ? "border-[#C5DCCB] bg-[#E5F1E8] text-[#245C45] hover:border-[#EDCACA] hover:bg-[#FFF1F1] hover:text-[#A33B3B]"
                                  : "border-transparent text-[#263D2E] hover:border-[#D8E6DB] hover:bg-[#EAF3EC]"
                              }`}
                            >
                              <span className="min-w-0 truncate">
                                {playlist.name}
                              </span>
                              {alreadyAdded ? (
                                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#D7EADB] px-2.5 py-1 text-[11px] font-bold text-[#245C45] group-hover:bg-[#F7DADA] group-hover:text-[#A33B3B]">
                                  <Check
                                    size={12}
                                    className="group-hover:hidden"
                                  />
                                  <span className="group-hover:hidden">
                                    {t("Added")}
                                  </span>
                                  <span className="group-hover:hidden">
                                    {t("· Remove")}
                                  </span>
                                  <span className="hidden group-hover:inline">
                                    {t("Remove")}
                                  </span>
                                </span>
                              ) : (
                                <Plus
                                  size={16}
                                  className="shrink-0 text-[#568365]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <form
                      onSubmit={handleCreatePlaylist}
                      className="shrink-0 border-t border-[#DCE7DE] bg-[#F7FAF7] p-3"
                    >
                      <label
                        htmlFor="reader-new-playlist"
                        className="mb-2 block text-xs font-bold text-[#344B3B]"
                      >
                        {t("Create playlist")}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="reader-new-playlist"
                          value={newPlaylistName}
                          onChange={(event) => {
                            setNewPlaylistName(event.target.value);
                            setPlaylistFeedback(null);
                          }}
                          maxLength={60}
                          placeholder={t("Name your collection")}
                          className="min-w-0 flex-1 rounded-xl border border-[#D3E0D6] bg-white px-3 py-2.5 text-sm text-[#263D2E] outline-none placeholder:text-[#829187] focus:border-[#568365] focus:ring-2 focus:ring-[#568365]/15"
                        />
                        <button
                          type="submit"
                          disabled={!newPlaylistName.trim()}
                          className="flex shrink-0 items-center gap-1 rounded-xl bg-[#245C45] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#173D30] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Plus size={14} />
                          {t("Create")}
                        </button>
                      </div>
                      {playlistFeedback && (
                        <p
                          className={`mt-2 text-xs ${
                            playlistFeedback.key ===
                            "A playlist with that name already exists."
                              ? "text-red-600"
                              : "text-[#245C45]"
                          }`}
                          role="status"
                        >
                          {t(playlistFeedback.key, playlistFeedback.values)}
                        </p>
                      )}
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              onClick={() => toggleKnown(song)}
              whileTap={{ scale: 0.94 }}
              animate={
                isKnown(song)
                  ? { scale: [1, 1.08, 1], y: [0, -3, 0] }
                  : { scale: 1, y: 0 }
              }
              className={`
            flex h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition sm:gap-2 sm:px-4 sm:text-sm
            ${
              isKnown(song)
                ? "border-[#A8D0B2]/50 bg-[#A8D0B2]/15 text-[#D8F2DE]"
                : "border-white/35 bg-transparent text-white hover:bg-white/10"
            }
          `}
            >
              {isKnown(song) ? (
                <>
                  <Check size={16} />
                  {t("Known")}
                </>
              ) : (
                <>
                  <BookOpen size={16} />
                  {t("Mark as known")}
                </>
              )}
            </motion.button>
          </motion.div>

          {/* Lyrics */}
          <div
            ref={lyricsRef}
            style={{ scrollbarWidth: "none" }}
            className="fixed inset-x-0 bottom-[96px] top-[96px] z-10 w-full overflow-y-auto px-6 pb-16 pt-4 sm:px-10"
            onClick={(event) => {
              event.stopPropagation();
              setIsHidden((previous) => !previous);
            }}
          >
            <div className="relative">
              {song.chorus && (
                <motion.div
                  initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-400 ">
                    {t("Chorus")}
                  </h3>

                  <p
                    style={{
                      letterSpacing: "-0.025em",
                      lineHeight: "1.55",
                      fontSize: `${fontSize}px`,
                      fontWeight: "600",
                      marginBottom: "24px",
                      color: "#dfdfdd",
                    }}
                  >
                    {song.chorus}
                  </p>
                </motion.div>
              )}

              {song.verses?.map((verse, index) => (
                <motion.div
                  key={index}
                  initial={{
                    opacity: 0.35,
                    y: 38,
                    scale: 0.985,
                    filter: "blur(3px)",
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  viewport={{ once: false, amount: 0.28 }}
                  transition={{
                    delay: 0.025,
                    duration: 0.42,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mb-6 last:mb-0"
                >
                  <h3
                    className="
                mb-2 text-sm font-bold
                uppercase tracking-wider text-gray-400
              "
                  >
                    {t("Verse {number}", { number: index + 1 })}
                  </h3>

                  <p
                    style={{
                      letterSpacing: "-0.025em",
                      lineHeight: "1.55",
                      fontSize: `${fontSize}px`,
                      fontWeight: "600",
                      marginBottom: "24px",
                      color: "#dfdfdd",
                    }}
                    className="
                  whitespace-pre-line
                "
                  >
                    {getVerseText(verse)}
                  </p>
                </motion.div>
              ))}

              {!song.chorus && (!song.verses || song.verses.length === 0) && (
                <p
                  className="
                py-6 text-center text-sm text-gray-500
              "
                >
                  {t("Lyrics are not available for this song.")}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
