
import { Heart, ListPlus } from "lucide-react";
import { useSongLibrary } from "../context/SongLibraryContext";

export default function SongActions({ song }) {
  const {
    toggleFavorite,
    isFavorite,
    playlists,
    addToPlaylist,
  } = useSongLibrary();

  const favorite = isFavorite(song);

  return (
    <div className="space-y-5 mt-5">

      <button
        type="button"
        onClick={() => toggleFavorite(song)}
        className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition ${
          favorite
            ? "bg-red-50 text-red-600"
            : "bg-[#E1EEE5] text-[#245C45]"
        }`}
      >
        <Heart
          size={18}
          fill={favorite ? "currentColor" : "none"}
        />

        {favorite ? "Remove from favorites" : "Add to favorites"}
      </button>

      <div>
        <h3 className="font-bold text-gray-800 mb-3">
          Add to playlist
        </h3>

        {playlists.length === 0 ? (
          <p className="text-sm text-gray-500">
            Create a playlist first to organize this song.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">

            {playlists.map((playlist) => {
              const alreadyAdded = playlist.songs.some(
                (item) =>
                  item.language === song.language &&
                  item.id === song.id
              );

              return (
                <button
                  key={playlist.id}
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => addToPlaylist(playlist.id, song)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition ${
                    alreadyAdded
                      ? "bg-gray-100 text-gray-400"
                      : "bg-[#E1EEE5] text-[#245C45] hover:bg-[#C8DFCE]"
                  }`}
                >
                  <ListPlus size={17} />

                  {alreadyAdded
                    ? `${playlist.name} ✓`
                    : playlist.name}
                </button>
              );
            })}

          </div>
        )}
      </div>

    </div>
  );
}
