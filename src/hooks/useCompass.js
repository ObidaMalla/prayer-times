import { useState, useEffect } from "react";  

export function useCompass() { // hook للبوصلة
  const [heading, setHeading] = useState(null); // اتجاه الموبايل، null يعني لسا ما في قراءة
  const [enabled, setEnabled] = useState(false); // هل شغلنا البوصلة؟

  useEffect(() => { // بيتنفذ لما تتغير enabled
    if (!enabled) return; // إذا مطفية ما منعمل شي

    const handle = (e) => { // بتشتغل كل ما يتحرك الموبايل، و e فيها قراءة الحساس
      if (e.webkitCompassHeading != null) setHeading(e.webkitCompassHeading); // آيفون: الاتجاه جاهز
      else if (e.absolute && e.alpha != null) setHeading(360 - e.alpha); // أندرويد: منعكس alpha
    };

    window.addEventListener("deviceorientationabsolute", handle); // منسمع لحدث أندرويد
    window.addEventListener("deviceorientation", handle); // ومنسمع لحدث آيفون

    return () => { // التنظيف، متل dispose
      window.removeEventListener("deviceorientationabsolute", handle); // منوقف الاستماع الأول
      window.removeEventListener("deviceorientation", handle); // ومنوقف التاني
    };
  }, [enabled]); // قائمة الاعتماد

  const start = async () => { // بتنادى من الزر
    const request = window.DeviceOrientationEvent?.requestPermission; // دالة الإذن، موجودة بآيفون
    // إذا موجودة منطلب الإذن، وإذا انرفض منوقف هون
    if (request && (await request.call(window.DeviceOrientationEvent)) !== "granted") return;
    setEnabled(true); // منشغل البوصلة، فبيتنفذ useEffect
  };

  return { heading, start }; // منرجع الاتجاه ودالة التشغيل
}