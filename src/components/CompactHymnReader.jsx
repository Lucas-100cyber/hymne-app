import { Fragment, useEffect, useRef, useState } from "react";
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
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [fontSize, setFontSize] = useState(34);
  const { registerBackHandler } = useBackNavigation();
  const lyricsRef = useRef(null);
  const hasAppliedLargeFontSize = useRef(false);
  const songKey = song ? getSongKey(song) : null;
  const initialActiveSection = song?.chorus
    ? "chorus"
    : song?.verses?.length
      ? "verse-0"
      : null;
  const [activeSectionState, setActiveSectionState] = useState({
    songKey,
    section: initialActiveSection,
  });
  const activeSection =
    activeSectionState.songKey === songKey
      ? activeSectionState.section
      : initialActiveSection;
  const setActiveSection = (section) =>
    setActiveSectionState({ songKey, section });
  const { scrollYProgress } = useScroll({ container: lyricsRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });
  const title = song ? splitSongTitle(song.title) : null;
  const fontSizeLimit = isLargeScreen ? 40 : 48;
  const displayedFontSize = Math.min(fontSize, fontSizeLimit);
  const showActions = !isHidden || isLargeScreen;
  const metadata = song
    ? [
        t(formatLanguage(song.language)),
        t(formatCategory(song.category)),
        title?.key ? t("Key of {key}", { key: title.key }) : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateLargeScreen = () => {
      setIsLargeScreen(mediaQuery.matches);

      if (mediaQuery.matches && !hasAppliedLargeFontSize.current) {
        setFontSize((size) => Math.min(size, 30));
        hasAppliedLargeFontSize.current = true;
      }
    };

    updateLargeScreen();
    mediaQuery.addEventListener("change", updateLargeScreen);

    return () => mediaQuery.removeEventListener("change", updateLargeScreen);
  }, []);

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

  const scrollToSection = (element) => {
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToChorus = () => {
    setActiveSection("chorus");
    scrollToSection(
      lyricsRef.current?.querySelector('[data-lyric-section="chorus"]')
    );
  };
  const jumpToVerse = (index) => {
    setActiveSection(`verse-${index}`);
    scrollToSection(
      lyricsRef.current?.querySelector(
        `[data-lyric-section="verse-${index}"]`
      )
    );
  };

  const updateActiveSection = () => {
    const scroller = lyricsRef.current;
    if (!scroller) return;

    const sections = scroller.querySelectorAll("[data-lyric-section]");
    const activationLine =
      scroller.getBoundingClientRect().top +
      Math.min(120, scroller.clientHeight * 0.2);
    let active = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top > activationLine) break;
      active = section;
    }

    const sectionKey = active?.getAttribute("data-lyric-section") ?? null;
    setActiveSection((current) =>
      current === sectionKey ? current : sectionKey
    );
  };

  const renderChorus = (key) => (
    <motion.div
      key={key}
      data-lyric-section="chorus"
      initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="scroll-mt-12"
    >
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-400">
        {t("Chorus")}
      </h3>
      <p
        style={{
          letterSpacing: "-0.025em",
          lineHeight: "1.55",
          fontSize: `${displayedFontSize}px`,
          fontWeight: "600",
          marginBottom: "24px",
          color: "#dfdfdd",
        }}
        className="whitespace-pre-line break-words [overflow-wrap:anywhere]"
      >
        {song.chorus}
      </p>
    </motion.div>
  );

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
            color: "#828280",
            fontFamily:
              "Inter, --apple-system , BlinkMacSystemFont, sans-serif",
          }}
          className="
        fixed inset-0 z-[70]
        flex items-center justify-center bg-[#484744]
        lg:bg-black/[0.72] lg:p-6
      "
          data-swipe-ignore
        >
          <div className="relative h-full w-full overflow-hidden bg-[#484744] lg:h-[min(90dvh,64rem)] lg:max-w-7xl lg:rounded-3xl lg:border lg:border-white/10 lg:shadow-2xl">
          <motion.div
            className="absolute left-0 right-0 top-0 z-[90] h-0.5 origin-left bg-[#a8c6ad]/60 lg:left-96"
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
            style={{ scrollbarWidth: "none" }}
            className="absolute inset-x-0 top-0 z-[80] flex h-[96px] shrink-0 items-center gap-3 overflow-hidden bg-[#484744] px-0 pr-3 lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-96 lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-y-auto lg:border-r lg:border-white/10 lg:px-6 lg:py-6 lg:pb-40"
          >
            <motion.button
              type="button"
              onClick={closeReader}
              aria-label={t("Close song details")}
              whileTap={{ scale: 0.82, x: -4 }}
              className="h-[96px] shrink-0 cursor-pointer p-4 transition-colors hover:bg-white/10 lg:h-12 lg:w-12 lg:rounded-xl lg:p-3"
            >
              <ArrowLeft
                style={{
                  color: "#e6e6e6",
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
          px-3 py-4 shrink-0 whitespace-nowrap lg:mt-8 lg:self-start
        "
            >
              {t("SONG  NO. {number}", { number: getSongNumber(song) })}
            </span>

            <div className="min-w-0 flex h-[64px] flex-1 flex-col items-start justify-center overflow-hidden lg:mt-6 lg:h-auto lg:w-full lg:flex-none">
              <h2
                style={{
                  color: "#e6e6e6",
                  fontWeight: "600",
                  letterSpacing: "-0.015em",
                }}
                className="w-full truncate text-[17px] lg:whitespace-normal lg:break-words"
              >
                {title?.localTitle}
              </h2>

              {title?.englishTitle && (
                <p className="w-full truncate text-xs font-medium text-[#b9b9b6] lg:whitespace-normal lg:break-words">
                  {title.englishTitle}
                </p>
              )}
              <p className="w-full truncate text-[11px] font-normal tracking-tight text-[#a6a6a4] lg:whitespace-normal lg:break-words">
                {metadata}
              </p>
            </div>

            {(song.chorus || song.verses?.length > 0) && (
              <nav
                aria-label={t("Jump to section")}
                className="hidden w-full lg:mt-10 lg:block"
              >
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#a6a6a4]">
                  {t("Jump to section")}
                </h3>
                <div className="space-y-1">
                  {song.chorus && (
                    <button
                      type="button"
                      onClick={jumpToChorus}
                      aria-current={
                        activeSection === "chorus" ? "location" : undefined
                      }
                      className={`w-full rounded-r-xl border-l-2 px-3 py-2 text-left text-sm font-medium transition ${
                        activeSection === "chorus"
                          ? "border-[#a8c6ad] bg-[#263d2e] text-[#e5f1e7]"
                          : "border-transparent text-[#c7c7c4] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {t("Chorus")}
                    </button>
                  )}
                  {song.verses?.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => jumpToVerse(index)}
                      aria-current={
                        activeSection === `verse-${index}`
                          ? "location"
                          : undefined
                      }
                      className={`w-full rounded-r-xl border-l-2 px-3 py-2 text-left text-sm font-medium transition ${
                        activeSection === `verse-${index}`
                          ? "border-[#a8c6ad] bg-[#263d2e] text-[#e5f1e7]"
                          : "border-transparent text-[#c7c7c4] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {t("Verse {number}", { number: index + 1 })}
                    </button>
                  ))}
                </div>
              </nav>
            )}
          </motion.div>

          <motion.div
            key="lyric-actions"
            initial={false}
            animate={
              !showActions
                ? { opacity: 0, y: 18, scale: 0.96 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className={`absolute inset-x-0 bottom-0 z-[85] flex h-[96px] items-center justify-around bg-[#484742] px-2 pb-3 shadow-[0_-18px_50px_rgba(30,30,30,0.35)] sm:px-3 ${
              showActions ? "" : "pointer-events-none hidden"
            } lg:left-0 lg:right-auto lg:h-36 lg:w-96 lg:flex-wrap lg:justify-center lg:gap-x-2 lg:gap-y-3 lg:border-t lg:border-white/10 lg:px-6 lg:py-5`}
          >
            <div className="flex h-10 items-center rounded-full border border-white/15 bg-white/[0.06] px-1">
              <motion.button
                type="button"
                onClick={() =>
                  setFontSize((size) =>
                    Math.max(22, Math.min(size, fontSizeLimit) - 2)
                  )
                }
                disabled={displayedFontSize <= 22}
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
                onClick={() =>
                  setFontSize((size) =>
                    Math.min(fontSizeLimit, Math.min(size, fontSizeLimit) + 2)
                  )
                }
                disabled={displayedFontSize >= fontSizeLimit}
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
                    className="absolute bottom-full left-1/2 z-20 mb-3 flex max-h-[min(70vh,28rem)] w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#484744] text-[#e6e6e6] shadow-[0_20px_60px_rgba(0,0,0,0.48)]"
                  >
                    <div className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-[#484744] px-4 py-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#c5dbc9]">
                        <ListPlus size={20} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#f0f0ee]">
                          {t("Add to playlist")}
                        </h3>
                        <p className="truncate text-xs text-[#b9b9b6]">
                          {t("Choose a collection for this hymn")}
                        </p>
                      </div>
                    </div>

                    {playlists.length === 0 ? (
                      <div className="shrink-0 px-4 py-5 text-center">
                        <p className="text-sm font-semibold text-[#e6e6e4]">
                          {t("No playlists yet")}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#b9b9b6]">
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
                                  ? "border-[#58765e] bg-[#2a4030] text-[#e1eee3] hover:border-[#8d5555] hover:bg-[#472e2e] hover:text-[#ffc9c9]"
                                  : "border-transparent text-[#e2e2df] hover:border-white/10 hover:bg-white/10"
                              }`}
                            >
                              <span className="min-w-0 truncate">
                                {playlist.name}
                              </span>
                              {alreadyAdded ? (
                                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#3b5741] px-2.5 py-1 text-[11px] font-bold text-[#e1eee3] group-hover:bg-[#5a3535] group-hover:text-[#ffc9c9]">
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
                                  className="shrink-0 text-[#a8c6ad]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <form
                      onSubmit={handleCreatePlaylist}
                      className="shrink-0 border-t border-white/10 bg-[#484744] p-3"
                    >
                      <label
                        htmlFor="reader-new-playlist"
                        className="mb-2 block text-xs font-bold text-[#d4d4d1]"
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
                          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#3d3c38] px-3 py-2.5 text-sm text-[#f0f0ee] outline-none placeholder:text-[#b9b9b6] focus:border-[#a8c6ad] focus:ring-2 focus:ring-[#a8c6ad]/20"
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
                              ? "text-red-300"
                                : "text-[#b8d5be]"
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
            className="absolute inset-x-0 bottom-[96px] top-[96px] z-10 w-full overflow-y-auto px-6 pb-16 pt-4 sm:px-10 lg:bottom-0 lg:left-96 lg:right-0 lg:top-0 lg:w-auto lg:px-12 lg:pb-10 lg:pt-14"
            onClick={(event) => {
              event.stopPropagation();
              setIsHidden((previous) => !previous);
            }}
            onScroll={updateActiveSection}
          >
            <div className="relative mx-auto w-full max-w-3xl min-w-0">
              {song.chorus && renderChorus("opening-chorus")}

              {song.verses?.map((verse, index) => (
                <Fragment key={index}>
                  <motion.div
                    data-lyric-section={`verse-${index}`}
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
                    className="mb-6 scroll-mt-12"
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
                        fontSize: `${displayedFontSize}px`,
                        fontWeight: "600",
                        marginBottom: "24px",
                        color: "#dfdfdd",
                      }}
                      className="
                  whitespace-pre-line
                  break-words [overflow-wrap:anywhere]
                "
                    >
                      {getVerseText(verse)}
                    </p>
                  </motion.div>
                  {song.chorus && index < song.verses.length - 1 &&
                    renderChorus(`chorus-after-${index}`)}
                </Fragment>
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
