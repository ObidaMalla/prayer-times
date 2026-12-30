
import { useQuery } from "@tanstack/react-query";
 import { getSurahList, getSurah, getJuz } from "../../../api/quranApi";
// القرآن ما بيتغير، فما منعيد الطلب (staleTime: Infinity)
export function useSurahList() {
  return useQuery({
    queryKey: ["surahList"],
    queryFn: getSurahList,
    staleTime: Infinity,
  });
}

export function useSurah(number) {
  return useQuery({
    queryKey: ["surah", number], // كل سورة إلها تخزينها
    queryFn: () => getSurah(number),
    //بدونها كل ما تطلع وتفوت على الصفحة ممكن يسأل السيرفر «هل صار في تحديث؟»، ومعها يفترض إن النص ثابت ومش محتاج يسأل.
 // القرآن ما بيتغير، فما منعيد الطلب
    staleTime: Infinity,
  });
}

export function useJuz(number) {
  return useQuery({
    queryKey: ["juz", number],
    queryFn: () => getJuz(number),
    staleTime: Infinity,
  });
}
