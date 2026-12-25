import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  Heart,
  ListMusic,
  Languages,
} from "lucide-react";

import { songs } from "../data/songs";

import { Title, Subtitle } from "../components/TextSizes";

import Chichewa from "./Chichewa";
import Chitumbuka from "./Chitumbuka";
import Favorites from "./Favorites";
import Playlists from "./Playlists";
import { useBackNavigation } from "../context/BackNavigationContext";
import { useSongLibrary } from "../context/SongLibraryContext";

export default function Library() {
  const [activeId, setActiveId] = useState("chichewa");
  const { registerBackHandler } = useBackNavigation();
  const { t } = useSongLibrary();

  const tabs = [
    ...songs.map((group) => ({
      id: group.language,
      label: group.language.charAt(0).toUpperCase() + group.language.slice(1),
      icon: Languages,
    })),
    {
      id: "favorites",
      label: "Favorites",
      icon: Heart,
    },
    {
      id: "playlists",
      label: "Playlists",
      icon: ListMusic,
    },
  ];

  useEffect(() => {
    return registerBackHandler(() => {
      if (activeId !== "chichewa") {
        setActiveId("chichewa");
        return true;
      }

      return false;
    });
  }, [activeId, registerBackHandler]);

  const renderContent = () => {
    switch (activeId) {
      case "chichewa":
        return <Chichewa />;

      case "chitumbuka":
        return <Chitumbuka />;

      case "favorites":
        return <Favorites />;

      case "playlists":
        return <Playlists />;

      default:
        return <p className="text-gray-500">{t("Select a language.")}</p>;
    }
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <header>
        <Subtitle>{t("YOUR COLLECTION")}</Subtitle>
        <Title className="mt-1">{t("Library")}</Title>

        <p className="text-gray-500 text-sm mt-2">
          {t("Explore songs, favorites and playlists.")}
        </p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">

        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              aria-pressed={isActive}
              className={`shrink-0 flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold transition ${
                isActive
                  ? "bg-[#245C45] text-white shadow-md"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-[#E1EEE5]"
              }`}
            >
              <Icon size={17} />

              <span className="capitalize">
                {t(tab.label)}
              </span>
            </button>
          );
        })}

      </div>

      {/* Selected tab content */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeId}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>

    </div>
  );
}