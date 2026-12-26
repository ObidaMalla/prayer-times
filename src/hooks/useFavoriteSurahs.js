import { useLocalStorage } from "./useLocalStorage"; // الحفظ بالمتصفح

export function useFavoriteSurahs() {
  // منحفظ أرقام السور بس، كنص JSON
  const [saved, setSaved] = useLocalStorage("favoriteSurahs", "[]");
  const favorites = JSON.parse(saved);

  // إذا موجودة منشيلها، وإذا لا منضيفها
  const toggleFavorite = (number) => {
    const next = favorites.includes(number)
      ? favorites.filter((n) => n !== number)
      : [...favorites, number];
    setSaved(JSON.stringify(next));
  };

  return { favorites, toggleFavorite };
}