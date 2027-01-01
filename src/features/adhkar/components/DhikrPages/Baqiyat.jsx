import DhikrPages from "./DhikrPages";

const ITEMS = [
  {
    target: 10,
    dhikr: "سُبحانَ اللهِ والحمدُ للهِ ولا إلهَ إلَّا اللهُ واللهُ أكبَرُ",proof: [],
  },
];

export default function Baqiyat({ onBack }) {
  return <DhikrPages onBack={onBack} title="الباقيات الصالحات" items={ITEMS} />;
}
