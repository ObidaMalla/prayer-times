import { useEffect, useState } from "react";

// متل useState للصفحة، بس بيحفظ ترتيب الصفحات بتاريخ المتصفح
export function useAppNavigation(startPage) {
  // إذا عملت refresh منرجع لنفس الصفحة
  const [page, setPage] = useState(window.history.state?.page ?? startPage);

  useEffect(() => {
    // أول مرة بس: منسجل الصفحة الأولى برقم 0
    if (window.history.state?.index === undefined) {
      window.history.replaceState({ page: startPage, index: 0 }, "");
    }

    // بيشتغل لما المستخدم يكبس رجوع أو تقدّم
    const handleBack = (event) => {
      setPage(event.state?.page ?? startPage);
    };

    window.addEventListener("popstate", handleBack);
    // متل dispose: منشيل المستمع
    return () => window.removeEventListener("popstate", handleBack);
  }, [startPage]);

  // متل Navigator.push
  const navigate = (newPage) => {
    // نفس الصفحة؟ ما منكررها بالـ stack
    if (newPage === page) return;

    const index = (window.history.state?.index ?? 0) + 1;
    window.history.pushState({ page: newPage, index }, "");
    setPage(newPage);
  };

  return [page, navigate];
}