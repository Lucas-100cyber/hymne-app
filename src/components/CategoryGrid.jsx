
import { BookOpen } from "lucide-react";
import CategoryCard from "./CategoryCard";
import { useSongLibrary } from "../context/SongLibraryContext";

import altar from "../assets/categories/altar.jpg";
import anthem from "../assets/categories/anthem.jpg";
import chorus from "../assets/categories/chorus.jpg";
import christmas from "../assets/categories/christmas.jpg";
import communion from "../assets/categories/communion.jpg";
import special from "../assets/categories/special.jpg";
import unknown from "../assets/categories/unknown.png";

const categoryImages = [
  altar,
  anthem,
  chorus,
  christmas,
  communion,
  special,
  unknown,
];

function getCategoryImage(category, index) {
  const name = category.toLowerCase();

  if (name.includes("anthem") || name.includes("national")) {
    return anthem;
  }

  if (name.includes("chorus")) {
    return chorus;
  }

  if (name.includes("christmas")) {
    return christmas;
  }

  if (name.includes("communion")) {
    return communion;
  }

  if (name.includes("special")) {
    return special;
  }

  if (
    name.includes("worship") ||
    name.includes("praise") ||
    name.includes("altar")
  ) {
    return altar;
  }

  return categoryImages[index % categoryImages.length];
}

export default function CategoryGrid({
  categories,
  onSelect,
}) {
  const { t } = useSongLibrary();

  if (!categories.length) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center">
        <BookOpen
          size={36}
          className="mx-auto mb-3 text-gray-300"
        />

        <p className="font-medium text-gray-600">
          {t("No categories available.")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map(([category, songList], index) => {
        const image = getCategoryImage(category, index);

        return (
          <CategoryCard
            key={category}
            category={category}
            songCount={songList.length}
            image={image}
            index={index}
            onOpen={() => onSelect(category)}
          />
        );
      })}
    </div>
  );
}
