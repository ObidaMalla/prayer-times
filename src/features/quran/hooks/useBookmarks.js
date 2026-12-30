import { useLocalStorage } from "../../../shared/hooks/useLocalStorage";
export function useBookmarks() {
  // localStorage بيحفظ نص بس، فمنحفظ المصفوفة كـ JSON
  const [saved, setSaved] = useLocalStorage("quranBookmarks", "[]");
  const bookmarks = JSON.parse(saved); // من نص لمصفوفة

  // لكل سورة علامة وحدة: منشيل القديمة ومنحط الجديدة بالأول
  const saveBookmark = (item) =>
    setSaved(JSON.stringify([item, ...bookmarks.filter((b) => b.surah !== item.surah)]));

  // حذف علامة سورة: منخلي كل شي إلا هي
  const removeBookmark = (surah) =>
    setSaved(JSON.stringify(bookmarks.filter((b) => b.surah !== surah)));

  return { bookmarks, saveBookmark, removeBookmark };
}