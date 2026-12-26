import { useState, useEffect } from "react"; // hooks من React

export function useCompass() {
  const [heading, setHeading] = useState(null); // اتجاه الموبايل، null يعني ما في قراءة
  const [rotation, setRotation] = useState(0); // زاوية قرص البوصلة المتراكمة
  const [enabled, setEnabled] = useState(false); // هل شغلنا البوصلة؟

  useEffect(() => {
    if (!enabled) return; // إذا مطفية ما منعمل شي

    const handle = (e) => { // بتشتغل كل ما يتحرك الموبايل
      let value = null;
      if (e.webkitCompassHeading != null) value = e.webkitCompassHeading; // آيفون
      else if (e.absolute && e.alpha != null) value = 360 - e.alpha; // أندرويد
      if (value === null) return; // قراءة ما بتفيدنا

      setHeading(value);
      // القرص بيلف عكس الموبايل، ومن أقصر طريق
      // prev هي الزاوية السابقة، فما عاد بدنا ref
      setRotation((prev) => prev + ((((-value - prev) % 360) + 540) % 360) - 180);
    };

    window.addEventListener("deviceorientationabsolute", handle); // أندرويد
    window.addEventListener("deviceorientation", handle); // آيفون

    return () => { // التنظيف، متل dispose
      window.removeEventListener("deviceorientationabsolute", handle);
      window.removeEventListener("deviceorientation", handle);
    };
  }, [enabled]);

  const start = async () => { // بتنادى من الزر
    const request = window.DeviceOrientationEvent?.requestPermission; // إذن الآيفون
    if (request && (await request.call(window.DeviceOrientationEvent)) !== "granted") return;
    setEnabled(true);
  };

  return { heading, rotation, start };
}