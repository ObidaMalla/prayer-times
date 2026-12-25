import { useState, useEffect } from "react";

// متل useState، بس القيمة بتضل محفوظة بعد ما تسكر الموقع
export function useLocalStorage(key, initialValue) {
  // الدالة جوا useState بتتنفذ مرة وحدة بس، أول ما يفتح الموقع
  const [value, setValue] = useState(() => {
    // إذا في قيمة محفوظة منرجعها، وإلا القيمة الافتراضية
    return localStorage.getItem(key) ?? initialValue;
  });

  // كل ما تتغير القيمة منحفظها
  useEffect(() => {
    localStorage.setItem(key, value);
  }, [key, value]);

  // نفس شكل useState: القيمة ودالة التعديل
  return [value, setValue];
}