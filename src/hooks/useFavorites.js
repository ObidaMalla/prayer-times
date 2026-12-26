import { useLocalStorage } from "./useLocalStorage"; // الحفظ بالمتصفح

export function useFavorites() {
  // localStorage بيحفظ نص بس، فمنحفظ المصفوفة كـ JSON
  const [saved, setSaved] = useLocalStorage("favoriteAyahs", "[]");
  const favorites = JSON.parse(saved); // من نص لمصفوفة

  // هل الآية محفوظة؟
  const isFavorite = (id) => favorites.some((f) => f.id === id);

  // إذا موجودة منشيلها، وإذا لا منضيفها
  const toggleFavorite = (ayah) => {
    const next = isFavorite(ayah.id)
      ? favorites.filter((f) => f.id !== ayah.id)
      : [...favorites, ayah];
    setSaved(JSON.stringify(next));
  };

  return { favorites, isFavorite, toggleFavorite };
}