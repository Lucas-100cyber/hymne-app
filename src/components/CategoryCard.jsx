import { motion } from "motion/react";
import { ChevronRight, Music2 } from "lucide-react";
import { useSongLibrary } from "../context/SongLibraryContext";

export default function CategoryCard({
  category,
  songCount,
  image,
  index = 0,
  onOpen,
}) {
  const name = category.replaceAll("-", " ");
  const { t } = useSongLibrary();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.055,
        duration: 0.38,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileTap={{ scale: 0.98 }}
      whileHover={{ y: -4 }}
      style={{
        backgroundColor: "var(--app-card)",
        borderColor: "var(--app-border)",
      }}
      className="group w-full shrink-0 overflow-hidden rounded-[26px] border shadow-sm transition-shadow duration-300 hover:shadow-xl"
    >
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left"
      >
        <div className="relative h-40 overflow-hidden bg-[#E1EEE5] sm:h-44">
          {image ? (
            <img
              src={image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#245C45] to-[#173D30]">
              <Music2 size={42} className="text-white/80" />
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold capitalize text-[#245C45] backdrop-blur">
            {t("Hymn category")}
          </span>
        </div>

        <div className="p-4">
          <h3
            className="line-clamp-1 text-lg font-bold capitalize"
            style={{ color: "var(--app-text)" }}
          >
            {name}
          </h3>

          <p
            className="mt-2 line-clamp-2 text-sm leading-relaxed"
            style={{ color: "var(--app-muted)" }}
          >
            {t("Explore the hymns collected in this category.")}
          </p>

          <div
            className="mt-4 flex flex-wrap gap-3 text-xs"
            style={{ color: "var(--app-muted)" }}
          >
            <span className="flex items-center gap-1.5">
              <Music2 size={14} />
              <span className="font-semibold tabular-nums">{songCount}</span>
              {t(songCount === 1 ? "hymn" : "hymns")}
            </span>
          </div>
        </div>
      </button>

      <div
        className="flex items-center justify-between border-t px-4 py-3"
        style={{ borderColor: "var(--app-border)" }}
      >
        <span
          className="text-sm font-semibold"
          style={{ color: "var(--app-muted)" }}
        >
          {t("Collection")}
        </span>

        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-1 rounded-full bg-[#245C45] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#173D30]"
        >
          {t("Open")}
          <ChevronRight size={14} />
        </button>
      </div>
    </motion.article>
  );
}
