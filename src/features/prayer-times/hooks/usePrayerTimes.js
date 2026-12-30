import { useQuery } from "@tanstack/react-query";
import { getPrayerTimes } from "../../../api/prayerApi";
// custom hook: اسمه لازم يبلش بـ use
/*export function usePrayerTimes(city) {
  return useQuery({
    // مفتاح التخزين: كل مدينة إلها بياناتها، ولما تتغير بينعمل طلب جديد
    queryKey: ["prayerTimes", city],

    // الدالة يلي بتجيب البيانات (الـ fetch تبعنا)
    queryFn: () => getPrayerTimes(city, "SA"),
  });
}*/
export function usePrayerTimes(latitude, longitude) {
  return useQuery({
    // كل موقع إله تخزينه الخاص
    queryKey: ["prayerTimes", latitude, longitude],
    queryFn: () => getPrayerTimes(latitude, longitude),
  });
}