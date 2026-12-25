
const STORAGE_KEY = "hymnbook-recent-songs";

export function getRecentlyOpenedSongs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function recordRecentlyOpened(song) {
  if (!song) return;

  const key = `${song.language || "unknown"}:${song.id}`;

  const current = getRecentlyOpenedSongs();

  const updated = [
    song,
    ...current.filter(
      (item) =>
        `${item.language || "unknown"}:${item.id}` !== key
    ),
  ].slice(0, 8);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  window.dispatchEvent(
    new Event("recent-songs-updated")
  );
}
