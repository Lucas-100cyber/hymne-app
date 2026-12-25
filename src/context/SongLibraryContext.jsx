import { createContext, useContext, useEffect, useState } from "react";
import { isSupportedLanguage, translate } from "../utils/translations";

const SongLibraryContext = createContext(null);
const STORAGE_KEY = "song-library-data";

export function getSongKey(song) {
  return `${String(song.language || "unknown").toLowerCase()}:${song.id}`;
}

const getToday = () => new Date().toLocaleDateString("en-CA");

function getInitialLibrary() {
  const defaults = {
    favorites: [],
    playlists: [],
    knownSongs: [],
    readingDays: [],
    theme: "light",
    appLanguage: "en",
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaults;

    const parsed = JSON.parse(saved);

    return {
      ...defaults,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
      knownSongs: Array.isArray(parsed.knownSongs) ? parsed.knownSongs : [],
      readingDays: Array.isArray(parsed.readingDays) ? parsed.readingDays : [],
      theme: ["light", "dark", "amoled"].includes(parsed.theme)
        ? parsed.theme
        : "light",
      appLanguage: isSupportedLanguage(parsed.appLanguage ?? parsed.language)
        ? parsed.appLanguage ?? parsed.language
        : "en",
    };
  } catch {
    return defaults;
  }
}

export function SongLibraryProvider({ children }) {
  const [library, setLibrary] = useState(getInitialLibrary);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
  }, [library]);

  // Apply the selected theme globally.
  useEffect(() => {
    const root = document.documentElement;

    root.setAttribute("data-theme", library.theme);
    root.style.colorScheme = library.theme === "light" ? "light" : "dark";
    root.lang = library.appLanguage;
  }, [library.theme, library.appLanguage]);
  const { favorites, playlists, knownSongs, readingDays, theme, appLanguage } =
    library;

  const t = (message, values) => translate(appLanguage, message, values);

  const setTheme = (nextTheme) => {
    if (!["light", "dark", "amoled"].includes(nextTheme)) return;

    setLibrary((current) => ({
      ...current,
      theme: nextTheme,
    }));
  };

  const setAppLanguage = (nextLanguage) => {
    if (!isSupportedLanguage(nextLanguage)) return;

    setLibrary((current) => ({
      ...current,
      appLanguage: nextLanguage,
    }));
  };

  const isFavorite = (song) =>
    favorites.some((item) => getSongKey(item) === getSongKey(song));

  const toggleFavorite = (song) => {
    const key = getSongKey(song);

    setLibrary((current) => ({
      ...current,
      favorites: current.favorites.some((item) => getSongKey(item) === key)
        ? current.favorites.filter((item) => getSongKey(item) !== key)
        : [...current.favorites, song],
    }));
  };

  const isKnown = (song) => knownSongs.includes(getSongKey(song));

  const toggleKnown = (song) => {
    const key = getSongKey(song);

    setLibrary((current) => ({
      ...current,
      knownSongs: current.knownSongs.includes(key)
        ? current.knownSongs.filter((item) => item !== key)
        : [...current.knownSongs, key],
    }));
  };

  // Call this whenever a user opens a hymn.
  const recordReading = () => {
    const today = getToday();

    setLibrary((current) => ({
      ...current,
      readingDays: current.readingDays.includes(today)
        ? current.readingDays
        : [...current.readingDays, today],
    }));
  };

  const getCurrentStreak = () => {
    const days = new Set(readingDays);
    let streak = 0;
    const date = new Date();

    if (!days.has(getToday())) {
      date.setDate(date.getDate() - 1);
    }

    while (days.has(date.toLocaleDateString("en-CA"))) {
      streak++;
      date.setDate(date.getDate() - 1);
    }

    return streak;
  };

  const clearFavorites = () => {
    setLibrary((current) => ({ ...current, favorites: [] }));
  };

  const createPlaylist = (name, song = null) => {
    const cleanName = name.trim();
    if (
      !cleanName ||
      playlists.some(
        (playlist) =>
          playlist.name.trim().toLocaleLowerCase() ===
          cleanName.toLocaleLowerCase()
      )
    ) {
      return false;
    }

    const playlist = {
      id:
        globalThis.crypto?.randomUUID?.() ??
        `playlist-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: cleanName,
      songs: song ? [song] : [],
      createdAt: new Date().toISOString(),
    };

    setLibrary((current) => {
      const alreadyExists = current.playlists.some(
        (item) =>
          item.name.trim().toLocaleLowerCase() === cleanName.toLocaleLowerCase()
      );

      if (alreadyExists) return current;

      return {
        ...current,
        playlists: [...current.playlists, playlist],
      };
    });

    return true;
  };

  const renamePlaylist = (playlistId, name) => {
    const cleanName = name.trim();
    if (!cleanName) return;

    setLibrary((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id === playlistId ? { ...playlist, name: cleanName } : playlist
      ),
    }));
  };

  const deletePlaylist = (playlistId) => {
    setLibrary((current) => ({
      ...current,
      playlists: current.playlists.filter(
        (playlist) => playlist.id !== playlistId
      ),
    }));
  };

  const addToPlaylist = (playlistId, song) => {
    const key = getSongKey(song);

    setLibrary((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) => {
        if (playlist.id !== playlistId) return playlist;

        const existingSongs = Array.isArray(playlist.songs)
          ? playlist.songs
          : [];

        if (existingSongs.some((item) => getSongKey(item) === key))
          return playlist;

        return {
          ...playlist,
          songs: [...existingSongs, song],
        };
      }),
    }));
  };

  const removeFromPlaylist = (playlistId, song) => {
    const key = getSongKey(song);

    setLibrary((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              songs: (Array.isArray(playlist.songs)
                ? playlist.songs
                : []
              ).filter((item) => getSongKey(item) !== key),
            }
          : playlist
      ),
    }));
  };

  const clearPlaylist = (playlistId) => {
    setLibrary((current) => ({
      ...current,
      playlists: current.playlists.map((playlist) =>
        playlist.id === playlistId ? { ...playlist, songs: [] } : playlist
      ),
    }));
  };

  return (
    <SongLibraryContext.Provider
      value={{
        favorites,
        playlists,
        knownSongs,
        readingDays,
        theme,
        setTheme,
        appLanguage,
        setAppLanguage,
        t,
        isFavorite,
        toggleFavorite,
        clearFavorites,
        isKnown,
        toggleKnown,
        recordReading,
        getCurrentStreak,
        createPlaylist,
        renamePlaylist,
        deletePlaylist,
        addToPlaylist,
        removeFromPlaylist,
        clearPlaylist,
      }}
    >
      {children}
    </SongLibraryContext.Provider>
  );
}

export function useSongLibrary() {
  const context = useContext(SongLibraryContext);

  if (!context) {
    throw new Error("useSongLibrary must be used inside SongLibraryProvider");
  }

  return context;
}
