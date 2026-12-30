import { useEffect, useState } from "react";

// متل useState للصفحة، بس بيحفظ ترتيب الصفحات بتاريخ المتصفح
export function useAppNavigation(startPage) {
  // إذا عملت refresh منرجع لنفس الصفحة
  const [page, setPage] = useState(window.history.state?.page ?? startPage);
  // هل نافذة المغادرة مفتوحة؟
  const [showExit, setShowExit] = useState(false);

  useEffect(() => {
    // أول مرة بس: منحط الحارس وبعده الصفحة الأولى
    if (window.history.state?.index === undefined) {
      window.history.replaceState({ exit: true }, "");
      window.history.pushState({ page: startPage, index: 0 }, "");
    }

    // بيشتغل لما المستخدم يكبس رجوع أو تقدّم
    const handleBack = (event) => {
      // وصلنا للحارس: يعني كان بالصفحة الأولى وكبس رجوع
      if (event.state?.exit) {
        // منرجّعه للصفحة الأولى ومنسأله
        window.history.pushState({ page: startPage, index: 0 }, "");
        setPage(startPage);
        setShowExit(true);
        return;
      }

      setShowExit(false);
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

  const exit = {
    open: showExit,
    cancel: () => setShowExit(false), // ضل بالتطبيق
    // منرجع خطوتين: فوق الصفحة الأولى والحارس
    confirm: () => {
      setShowExit(false);
      window.history.go(-2);
    },
  };

  return [page, navigate, exit];
}