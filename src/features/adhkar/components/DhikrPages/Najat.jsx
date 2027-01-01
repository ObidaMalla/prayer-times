import DhikrPages from "./DhikrPages";

const ITEMS = [
  {
    target: 7,
    dhikr: "اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ",
    proof: [
    ],
  },
  {
    target: 10,
    dhikr: "لَا إِلَهَ إِلَّا اللَّهُ",
    proof: [
      "عَنْ عِتْبَانَ بْنِ مَالِكٍ أَنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ: «إِنَّ اللَّهَ قَدْ حَرَّمَ عَلَى النَّارِ مَنْ قَالَ: لَا إِلَهَ إِلَّا اللَّهُ، يَبْتَغِي بِذَلِكَ وَجْهَ اللَّهِ».",
    ],
  },
];

export default function Najat({ onBack }) {
  return <DhikrPages onBack={onBack} title="النجاة من النار" items={ITEMS} />;
}