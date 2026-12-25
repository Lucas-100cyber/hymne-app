import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Heart,
  ListPlus,
} from "lucide-react";

import {
  useSongLibrary,
  getSongKey,
} from "../context/SongLibraryContext";
import { useBackNavigation } from "../context/BackNavigationContext";

function getSongNumber(song) {
  return song.no ?? song.number ?? song.id;
}

function getVerseText(verse) {
  if (typeof verse === "string") return verse;
  return verse?.lyrics ?? "";
}

export default function CompactHymnReader({ song, onClose }) {
  const {
    toggleFavorite,
    isFavorite,
    playlists,
    addToPlaylist,
    isKnown,
    toggleKnown,
  } = useSongLibrary();

  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const [isHidden, setIsHidden] = useState(true);
  const { registerBackHandler } = useBackNavigation();
  const lyricsRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: lyricsRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });

  const closeReader = () => {
    setShowPlaylistMenu(false);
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
    setShowPlaylistMenu(false);
  };

  const songAlreadyInPlaylist = (playlist) => {
    const selectedKey = getSongKey(song);

    return playlist.songs?.some(
      (playlistSong) => getSongKey(playlistSong) === selectedKey
    );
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
        fontFamily: "Inter, --apple-system , BlinkMacSystemFont, sans-serif",
      }}
      className="
        fixed inset-0 z-[70]
        flex items-center justify-center
      "
    >
      <motion.div
        className="fixed left-0 right-0 top-0 z-[90] h-[3px] origin-left bg-[#dfdfdd]"
        style={{ scaleX: smoothProgress }}
      />

      {/* Modal header */}
      <motion.div
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-[80] h-[96px] shrink-0 overflow-hidden bg-[#484744] flex items-center gap-3 px-0 pr-3"
      >
        <motion.button
          type="button"
          onClick={closeReader}
          aria-label="Close song details"
          whileTap={{ scale: 0.82, x: -4 }}
          whileHover={{ scale: 1.06, backgroundColor: "rgba(107,114,128,0.35)" }}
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

        <span className="
          text-sm
          font-semibold
          bg-[#e6e6e6]
          rounded-lg
          text-[#484744]
          px-3 py-4 shrink-0 whitespace-nowrap
        ">
          SONG  NO. {getSongNumber(song)}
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
            {song.title}
          </h2>

          <p
            style={{
              color: "#a6a6a4",
              fontSize: "15px",
              fontWeight: "400",
              letterSpacing: "-0.01em",
            }}
          >
            {song.category} · {song.language}
          </p>
        </div>

      </motion.div>

      <motion.div
        key="lyric-actions"
        initial={false}
        animate={isHidden
          ? { opacity: 0, y: 18, scale: 0.96 }
          : { opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={`fixed inset-x-0 bottom-0 z-[85] h-[96px] items-center justify-around bg-[#484742] px-3 pb-3 shadow-[0_-18px_50px_rgba(30,30,30,0.35)] ${isHidden ? "pointer-events-none hidden" : "flex"}`}
      >
        <motion.button
          type="button"
          onClick={() => toggleFavorite(song)}
          aria-label="Toggle favourite"
          whileTap={{ scale: 0.72, rotate: isFavorite(song) ? -12 : 12 }}
          animate={isFavorite(song)
            ? { scale: [1, 1.28, 1], rotate: [0, -8, 0] }
            : { scale: 1, rotate: 0 }}
          transition={{ duration: 0.32 }}
          className={isFavorite(song) ? "text-red-500" : "text-[#b8b8b8]"}
        >
          <Heart size={30} fill="currentColor" />
        </motion.button>

        <div className="relative h-11">
          <motion.button
            type="button"
            onClick={() => setShowPlaylistMenu((value) => !value)}
            aria-label="Add to playlist"
            whileTap={{ scale: 0.82, rotate: 8 }}
            animate={showPlaylistMenu
              ? { rotate: 45, scale: 1.08 }
              : { rotate: 0, scale: 1 }}
            className="rounded-full p-2 text-[#e6e6e6] transition hover:bg-gray-100"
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
                className="absolute bottom-full mb-3 left-1/2 z-20 w-56 -translate-x-1/2 rounded border border-gray-600 bg-[#484744] p-2 shadow-xl"
              >
                <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#e6e6e6]">
                  Add to playlist
                </p>

                {playlists.length === 0 ? (
                  <p className="px-3 py-3 text-sm font-bold text-[#f2f4f6]">
                    No playlists created yet.
                  </p>
                ) : (
                  playlists.map((playlist) => {
                    const alreadyAdded = songAlreadyInPlaylist(playlist);

                    return (
                      <button
                        key={playlist.id}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddToPlaylist(playlist.id)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[#f2f4f6] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span className="truncate">{playlist.name}</span>
                        {alreadyAdded && (
                          <span className="text-xs text-[#245C45]">Added</span>
                        )}
                      </button>
                    );
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          onClick={() => toggleKnown(song)}
          whileTap={{ scale: 0.94 }}
          animate={isKnown(song)
            ? { scale: [1, 1.08, 1], y: [0, -3, 0] }
            : { scale: 1, y: 0 }}
          className={`
            flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition
            ${isKnown(song) ? "text-[#f2f4f7]" : "text-white"}
          `}
        >
          {isKnown(song) ? (
            <>
              <Check size={16} />
              Known
            </>
          ) : (
            <>
              <BookOpen size={16} />
              Mark as known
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
                Chorus
              </h3>

              <p
                style={{
                  letterSpacing: "-0.025em",
                  lineHeight: "1.4",
                  fontSize: "34px",
                  fontWeight: "700",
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
              initial={{ opacity: 0.35, y: 38, scale: 0.985, filter: "blur(3px)" }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              viewport={{ once: false, amount: 0.28 }}
              transition={{
                delay: 0.025,
                duration: 0.42,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mb-6 last:mb-0"
            >
              <h3 className="
                mb-2 text-sm font-bold
                uppercase tracking-wider text-gray-400
              ">
                Verse {index + 1}
              </h3>

              <p
                style={{
                  letterSpacing: "-0.025em",
                  lineHeight: "1.4",
                  fontSize: "34px",
                  fontWeight: "700",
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

          {!song.chorus &&
            (!song.verses || song.verses.length === 0) && (
              <p className="
                py-6 text-center text-sm text-gray-500
              ">
                Lyrics are not available for this song.
              </p>
            )}
        </div>
      </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
