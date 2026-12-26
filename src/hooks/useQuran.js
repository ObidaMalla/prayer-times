import { useQuery } from "@tanstack/react-query";
import { getSurahList, getSurah } from "../api/quranApi";

export function useSurahList() {
  return useQuery({
    queryKey: ["surahList"],
    queryFn: getSurahList,
    //بدونها كل ما تطلع وتفوت على الصفحة ممكن يسأل السيرفر «هل صار في تحديث؟»، ومعها يفترض إن النص ثابت ومش محتاج يسأل.
    staleTime: Infinity, // القرآن ما بيتغير، فما منعيد الطلب
  });
}

export function useSurah(number) {
  return useQuery({
    queryKey: ["surah", number], // كل سورة إلها تخزينها
    queryFn: () => getSurah(number),
    staleTime: Infinity,
  });
}