import { useState, useRef, useImperativeHandle } from "react";
import { useQuery } from "@tanstack/react-query";
import { CircularProgress } from "@mui/material"; // دائرة التحميل
import { useLocalStorage } from "../hooks/useLocalStorage"; // ⭐ لحفظ حالة الزر
import "./SurahPlayer.css";

// بتجيب رابط الصوت وتوقيت الآيات (7 = العفاسي)
async function getTimings(number) {
  const response = await fetch(
    `https://api.quran.com/api/v4/chapter_recitations/7/${number}?segments=true`
  );
  if (!response.ok) throw new Error("فشل جلب التوقيت");
  const result = await response.json();
  return result.audio_file;
}

// بتحوّل الثواني لشكل 1:05، وإذا في ساعات 1:02:05
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// ⭐ ref: مشان صفحة القراءة تقدر تنادي المشغّل
export default function SurahPlayer({ ref, number, onAyahChange }) {
  const audioRef = useRef(null); // عنصر الصوت
  const stopAtRef = useRef(null); // ⭐ وين منوقف (null يعني كمل للآخر)
  const [tapMode, setTapMode] = useLocalStorage("tapAyah", "off"); // ⭐ مفعّل أو مطفي
  const [playing, setPlaying] = useState(false); // عم يقرأ؟
  const [loading, setLoading] = useState(false); // عم يحمّل الصوت؟
  const [error, setError] = useState(false); // فشل الصوت؟
  const [time, setTime] = useState(0); // وين وصل
  const [duration, setDuration] = useState(0); // طول السورة

  // رابط الصوت والتوقيت
  const { data, isPending, isError } = useQuery({
    queryKey: ["timings", number],
    queryFn: () => getTimings(number),
    staleTime: Infinity,
  });

  // بتبلش التشغيل من المكان الحالي
  const start = () => {
    if (error) audioRef.current.load(); // بعد الفشل منحاول من جديد
    setError(false);
    setLoading(true);
    audioRef.current.play().catch(() => setLoading(false));
  };

  // ⭐ الدوال يلي بتقدر تناديها صفحة القراءة
  useImperativeHandle(ref, () => ({
    playOne(ayahNumber) {
      if (tapMode !== "on" || !data) return; // الزر مطفي أو لسا ما وصل التوقيت
      const verse = data.timestamps.find((t) => t.verse_key === `${number}:${ayahNumber}`);
      if (!verse) return;
      stopAtRef.current = verse.timestamp_to; // منوقف بآخر الآية
      audioRef.current.currentTime = verse.timestamp_from / 1000; // منروح لأولها
      onAyahChange(ayahNumber); // منلوّنها فوراً
      start();
    },
  }));

  // زر تشغيل وإيقاف السورة
  const toggle = () => {
    if (playing) {
      audioRef.current.pause();
      return;
    }
    stopAtRef.current = null; // ⭐ السورة كلها، بدون توقف
    start();
  };

  // كل ما يتقدم الصوت
  const handleTime = (e) => {
    const seconds = e.target.currentTime;
    setTime(seconds);
    const ms = seconds * 1000; // التوقيت بالميلي ثانية

    // ⭐ وصلنا لآخر الآية المطلوبة؟ منوقف قبلها بشوي، مشان ما يدخل بيلي بعدها
    if (stopAtRef.current && ms >= stopAtRef.current - 200) {
      stopAtRef.current = null;
      e.target.pause();
      return;
    }

    const verse = data.timestamps.find((t) => ms >= t.timestamp_from && ms < t.timestamp_to);
    if (verse) onAyahChange(Number(verse.verse_key.split(":")[1]));
  };

  // لما المستمع يسحب الشريط
  const seek = (e) => {
    const value = Number(e.target.value);
    stopAtRef.current = null; // ⭐
    audioRef.current.currentTime = value;
    setTime(value);
  };

  const busy = isPending || loading; // أي نوع تحميل

  return (
        // صندوق بيجمع الشريط والزر جنب بعض
    <div className="player-row">
    <div className="player">
      <audio
        ref={audioRef}
        src={data?.audio_url}
        preload="auto"
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onTimeUpdate={handleTime}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onEnded={() => onAyahChange(null)} /* خلصت السورة، منشيل اللون */
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onCanPlay={() => setLoading(false)}
        onError={() => {
          setError(true);
          setLoading(false);
          setPlaying(false);
        }}
      />

      <button className="player__button" onClick={toggle} disabled={!data}>
        {busy ? (
          <>
            <CircularProgress size={14} color="inherit" /> عم يحمّل...
          </>
        ) : playing ? (
          "⏸ إيقاف"
        ) : (
          "▶ استمع للسورة"
        )}
      </button>

      <input
        type="range"
        min="0"
        max={duration || 0}
                step="any" /* بيقبل أجزاء الثانية، فبيوصل للآخر */

        value={time}
        onChange={seek}
        disabled={!duration}
        aria-label="موضع القراءة"
      />

      <span dir="ltr">
        {formatDuration(time)} / {duration ? formatDuration(duration) : "--:--"}
      </span>



      {(error || isError) && <span role="alert">تعذر تحميل الصوت، تأكد من النت.</span>}
    </div>

      {/* الزر لحاله، برا شريط الصوت */}
      <label className="tap-switch">
        <input
          type="checkbox"
          checked={tapMode === "on"}
          onChange={(e) => setTapMode(e.target.checked ? "on" : "off")}
        />
        <span className="tap-switch__track" /> {/* شكل المفتاح */}
        صوت الآية بالكبس
      </label>
    </div>
  );}