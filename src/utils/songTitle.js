const MUSIC_KEY_PATTERN =
  /^(?:A(?:b|#)?|B(?:b|#)?|C(?:b|#)?|D(?:b|#)?|E(?:b|#)?|F(?:b|#)?|G(?:b|#)?)(?:\s*\([^)]*\))?$/i;

export function formatLanguage(language = "") {
  const text = String(language).trim();

  return text
    ? text.charAt(0).toLocaleUpperCase() + text.slice(1).toLocaleLowerCase()
    : "";
}

export function formatCategory(category = "") {
  const text = String(category).trim();

  return !text || text.toLocaleLowerCase() === "unknown"
    ? ""
    : text
        .replaceAll("-", " ")
        .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

export function splitSongTitle(title = "") {
  const text = String(title).trim();
  const parts = text
    .split(/\s+(?:—|–)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    const possibleKey = parts[1];

    if (MUSIC_KEY_PATTERN.test(possibleKey)) {
      return {
        localTitle: parts[0],
        key: possibleKey,
        englishTitle: parts.slice(2).join(" — ") || "",
      };
    }

    return {
      localTitle: parts[0],
      key: "",
      englishTitle: parts.slice(1).join(" — "),
    };
  }

  return {
    localTitle: text,
    key: "",
    englishTitle: "",
  };
}
