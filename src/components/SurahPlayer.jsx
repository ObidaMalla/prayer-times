import { useState, useRef } from "react";
import { CircularProgress } from "@mui/material"; // دائرة التحميل
import "./SurahPlayer.css";

// بتحوّل الثواني لشكل 1:05، وإذا في ساعات 1:02:05
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// number: رقم السورة
export default function SurahPlayer({ number }) {
  const audioRef = useRef(null); // منمسك فيه عنصر الصوت
  const [playing, setPlaying] = useState(false); // كبسنا تشغيل؟
  const [loading, setLoading] = useState(false); // ⭐ عم يحمّل؟
  const [error, setError] = useState(false); // ⭐ فشل التحميل؟
  const [time, setTime] = useState(0); // وين وصل
  const [duration, setDuration] = useState(0); // طول السورة

  // تشغيل وإيقاف
  const toggle = () => {
    const audio = audioRef.current;
    if (playing) {
      audio.pause();
      return;
    }
    if (error) audio.load(); // ⭐ بعد الفشل منحاول من جديد
    setError(false);
    setLoading(true); // ⭐ منبين التحميل فوراً مع الكبسة
    audio.play().catch(() => setLoading(false));
  };

  // لما المستمع يسحب الشريط
  const seek = (e) => {
    const value = Number(e.target.value);
    audioRef.current.currentTime = value;
    setTime(value);
  };

  return (
    <div className="player">
      <audio
        ref={audioRef}
        src={`https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${number}.mp3`}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onTimeUpdate={(e) => setTime(e.target.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onWaiting={() => setLoading(true)} /* ⭐ وقف لينزّل */
        onPlaying={() => setLoading(false)} /* ⭐ بلش الصوت */
        onCanPlay={() => setLoading(false)} /* ⭐ صار جاهز */
        onError={() => {
          setError(true);
          setLoading(false);
          setPlaying(false);
        }}
      />

      <button className="player__button" onClick={toggle}>
        {/* ⭐ الزر بيتغير حسب الحالة */}
        {loading ? (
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
        value={time}
        onChange={seek}
        disabled={!duration} /* ⭐ ما بينسحب قبل ما نعرف الطول */
        aria-label="موضع القراءة"
      />

      <span dir="ltr">
        {formatDuration(time)} / {duration ? formatDuration(duration) : "--:--"}
      </span>

      {/* ⭐ رسالة الفشل */}
      {error && (
        <span role="alert">تعذر تحميل الصوت، تأكد من النت وجرب مرة تانية.</span>
      )}
    </div>
  );
}
