 import { getGovernorates } from "../data/locations"; // محافظات الدولة
import { MAKKAH } from "../data/prayers"; // الموقع الافتراضي
import { useLocalStorage } from "../../../shared/hooks/useLocalStorage";
// كل شي بيخص اختيار المكان  
export function useSelectedLocation() {
  // محفوظين بالمتصفح، وأول مرة بيكونوا فاضيين
  const [countryCode, setCountryCode] = useLocalStorage("countryCode", "");
  const [governorateCode, setGovernorateCode] = useLocalStorage("governorateCode", "");

  // محافظات الدولة المختارة بس
  const governorates = countryCode ? getGovernorates(countryCode) : [];
  // المحافظة المختارة (أو undefined)
  const governorate = governorates.find((g) => g.code === governorateCode);

  // لما تتغير الدولة منفضي المحافظة القديمة
  const changeCountry = (code) => {
    setCountryCode(code);
    setGovernorateCode("");
  };

  return {
    countryCode,
    governorateCode,
    governorates,
    cityName: governorate?.name ?? "مكة المكرمة", // الاسم للعرض
    location: governorate ?? MAKKAH, // الإحداثيات للطلب
    changeCountry,
    changeGovernorate: setGovernorateCode,
  };
}