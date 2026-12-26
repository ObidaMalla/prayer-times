// بتحول "17:45" لـ "5:45 PM"
export function formatTime(time) {
  // منفصل النص عند ":" ونحوله لأرقام
  const [hours, minutes] = time.split(":").map(Number);

  // من 12 وطالع يعني بعد الظهر
  const period = hours >= 12 ? "مساءً" : "صباحاً";

  // باقي القسمة على 12: الـ 17 بتصير 5
  // و || 12 مشان الـ 0 والـ 12 يطلعوا 12
  const hours12 = hours % 12 || 12;

  // padStart بيخلي الدقيقة 5 تصير 05
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}