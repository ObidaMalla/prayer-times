import { useQuery } from "@tanstack/react-query"; // لإدارة التحميل والخطأ والبيانات
import { getQibla } from "../../../api/qiblaApi";
function getPosition() { // بتجيب موقعك من المتصفح
  // Promise متل Future: resolve للنجاح، و reject للفشل
  return new Promise((resolve, reject) => {
    // المتصفح هون بيطلب إذنك
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true, // أدق موقع ممكن
      timeout: 15000, // أقصى انتظار 15 ثانية (بالميلي ثانية)
    });
  });
}

export function useQibla() { // custom hook، اسمه بيبلش بـ use
  return useQuery({ // بيرجع data و isPending و isError و refetch
    queryKey: ["qibla"], // اسم التخزين بالـ cache
    queryFn: async () => { // الدالة يلي بتجيب البيانات
      const { coords } = await getPosition(); // منأخد coords من رد الموقع
      return getQibla(coords.latitude, coords.longitude); // منجيب زاوية القبلة
    },
    retry: false, // إذا فشل ما يعيد المحاولة لحاله
    staleTime: Infinity, // منعتبر النتيجة صالحة دايماً وما منعيد الطلب
  });
}