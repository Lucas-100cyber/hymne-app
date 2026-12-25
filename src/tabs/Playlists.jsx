
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Music2,
  ListMusic,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Trash2,
  X,
  Plus,
} from "lucide-react";

import {
  useSongLibrary,
  getSongKey,
} from "../context/SongLibraryContext";

import ConfirmModal from "../components/ComfirmModal";
import CompactHymnReader from "../components/CompactHymnReader";
import { recordRecentlyOpened } from "../utils/recentSongs";
import { useBackNavigation } from "../context/BackNavigationContext";
import { splitSongTitle } from "../utils/songTitle";

export default function Playlists() {
  const {
    playlists,
    deletePlaylist,
    removeFromPlaylist,
    clearPlaylist,
    createPlaylist,
    recordReading,
  } = useSongLibrary();

  const [expandedPlaylist, setExpandedPlaylist] = useState(null);
  const [selectedSong, setSelectedSong] = useState(null);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const { registerBackHandler } = useBackNavigation();

  const askConfirmation = (details, action) => {
    setConfirmation({
      ...details,
      action,
    });
  };

  const handleCreate = () => {
    const name = newPlaylistName.trim();

    if (!name) return;

    const alreadyExists = playlists.some(
      (playlist) =>
        playlist.name.toLocaleLowerCase() === name.toLocaleLowerCase()
    );

    if (alreadyExists) return;

    createPlaylist(name);
    setNewPlaylistName("");
    setShowCreate(false);
  };

  const handleDeletePlaylist = (playlist) => {
    askConfirmation(
      {
        title: "Delete playlist?",
        message: `Delete "${playlist.name}" and all its saved songs?`,
        confirmText: "Delete",
      },
      () => {
        deletePlaylist(playlist.id);

        if (expandedPlaylist === playlist.id) setExpandedPlaylist(null);
      }
    );
  };

  const handleRemoveSong = (playlist, song) => {
    askConfirmation(
      {
        title: "Remove song?",
        message: `Remove "${song.title}" from "${playlist.name}"?`,
        confirmText: "Remove",
      },
      () => {
        removeFromPlaylist(playlist.id, song);
        if (getSongKey(selectedSong || {}) === getSongKey(song)) setSelectedSong(null);
      }
    );
  };

  const handleClearPlaylist = (playlist) => {
    if (!playlist.songs?.length) return;

    askConfirmation(
      {
        title: "Clear playlist?",
        message: `Remove all songs from "${playlist.name}"?`,
        confirmText: "Clear all",
      },
      () => {
        clearPlaylist(playlist.id);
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
    return registerBackHandler(() => {
      if (selectedSong) {
        setSelectedSong(null);
        return true;
      }

      if (confirmation) {
        setConfirmation(null);
        return true;
      }

      if (showCreate) {
        setShowCreate(false);
        return true;
      }

      if (expandedPlaylist) {
        setExpandedPlaylist(null);
        return true;
      }

      return false;
    });
  }, [
    selectedSong,
    confirmation,
    showCreate,
    expandedPlaylist,
    registerBackHandler,
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 pb-28">
      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Playlists
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Organise your songs into collections.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((value) => !value)}
          className="flex items-center gap-2 rounded-xl bg-[#245C45] px-4 py-3 text-sm font-semibold text-white hover:bg-[#173D30]"
        >
          <Plus size={17} />
          New playlist
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Playlist name
          </label>

          <div className="flex gap-2">
            <input
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
              }}
              placeholder="e.g. Sunday Worship"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#245C45]"
            />

            <button
              type="button"
              onClick={handleCreate}
              disabled={!newPlaylistName.trim()}
              className="rounded-xl bg-[#245C45] px-4 text-sm font-semibold text-white disabled:opacity-40"
            >
              Create
            </button>
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      {playlists.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[28px] border border-gray-100 bg-white px-6 py-12 text-center shadow-sm"
        >
          <div className="absolute -right-12 -top-12 size-36 rounded-full bg-[#E1EEE5]/70" />
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="relative mx-auto mb-5 flex size-16 items-center justify-center rounded-[20px] bg-[#245C45] text-white"
          >
            <ListMusic size={32} />
          </motion.div>
          <h2 className="relative text-xl font-bold text-gray-900">
            Create your first playlist
          </h2>
          <p className="relative mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Group hymns for worship, study, or a special occasion.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {playlists.map((playlist) => {
            const isExpanded = expandedPlaylist === playlist.id;
            const playlistSongs = playlist.songs || [];

            return (
              <motion.div
                key={playlist.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                className="overflow-hidden rounded-[24px] border border-gray-100 bg-white shadow-[0_14px_35px_-28px_rgba(36,92,69,0.7)]"
              >
                <div className="flex items-center gap-3 p-4 sm:p-5">
                  <motion.div
                    whileHover={{ rotate: -5, scale: 1.05 }}
                    className="flex size-12 shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#DCEADF] to-[#BDD3C4] text-[#245C45]"
                  >
                    <ListMusic size={21} />
                  </motion.div>

                  <button
                    type="button"
                    onClick={() => {
                      setExpandedPlaylist(
                        isExpanded ? null : playlist.id
                      );
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="truncate font-semibold text-gray-900">
                      {playlist.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {playlistSongs.length}{" "}
                      {playlistSongs.length === 1 ? "song" : "songs"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeletePlaylist(playlist)}
                    aria-label="Delete playlist"
                    className="rounded-xl p-2 text-red-400 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPlaylist(
                        isExpanded ? null : playlist.id
                      )
                    }
                    aria-label={isExpanded ? "Collapse playlist" : "Expand playlist"}
                    className="rounded-xl p-2 text-gray-500 hover:bg-gray-100"
                  >
                    {isExpanded ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-gray-100 bg-gray-50 p-3"
                    >
                    {playlistSongs.length > 0 && (
                      <div className="mb-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleClearPlaylist(playlist)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Clear playlist
                        </button>
                      </div>
                    )}

                    {playlistSongs.length === 0 ? (
                      <div className="py-8 text-center">
                        <Music2
                          size={28}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="text-sm text-gray-500">
                          This playlist is empty.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {playlistSongs.map((song) => {
                          const key = getSongKey(song);

                          return (
                            <div
                              key={key}
                              className="overflow-hidden rounded-xl bg-white"
                            >
                              <div className="flex items-center gap-2 p-3">
                                <Music2
                                  size={17}
                                  className="shrink-0 text-[#245C45]"
                                />

                                <button
                                  type="button"
                                  onClick={() => openSong(song)}
                                  className="min-w-0 flex-1 text-left"
                                >
                                  <p className="truncate text-sm font-semibold text-gray-800">
                                    {song.title}
                                  </p>
                                  <p className="mt-1 text-xs capitalize text-gray-400">
                                    {song.language || "Song"}
                                  </p>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveSong(playlist, song)
                                  }
                                  aria-label="Remove song"
                                  className="rounded-lg p-2 text-red-400 hover:bg-red-50"
                                >
                                  <X size={17} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openSong(song)}
                                  aria-label="Toggle lyrics"
                                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                                >
                                  <ChevronRight size={18} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmation)}
        title={confirmation?.title}
        message={confirmation?.message}
        confirmText={confirmation?.confirmText || "Confirm"}
        cancelText="Cancel"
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
