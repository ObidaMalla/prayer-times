import { useState } from "react";
import SurahReader from "../components/SurahReader"; // قراءة السورة
import JuzReader from "../components/JuzReader"; // قراءة الجزء
import { useBookmarks } from "../hooks/useBookmarks"; // المحفوظات
import "./BookmarksPage.css";

// القائمة لحالها، مشان تقرأ المحفوظات من جديد كل ما ترجع إلها
function BookmarkList({ onOpen }) {
  const { bookmarks, removeBookmark } = useBookmarks();

  return (
    <div className="saved">
      <h2>المحفوظات</h2>
      {bookmarks.length === 0 && <p>ما في شي محفوظ. افتح سورة واكبس «احفظ مكاني».</p>}

      {bookmarks.map((b) => (
        <article key={b.surah} className="saved__card">
          {/* منبعت معلومات العلامة كلها */}
          <button className="saved__open" onClick={() => onOpen(b)}>
            <strong>{b.name}</strong>
            <span>
              وقفت عند الآية {b.ayah} من {b.total}، صفحة {b.page}
              {/* إذا حفظتها من الأجزاء */}
              {b.juz && `، الجزء ${b.juz}`}
            </span>
            <progress value={b.ayah} max={b.total} />
          </button>
          <button className="saved__delete" onClick={() => removeBookmark(b.surah)}>حذف</button>
        </article>
      ))}
    </div>
  );
}

export default function BookmarksPage() {
  const [open, setOpen] = useState(null); // المفتوح هلأ

  if (!open) return <BookmarkList onOpen={setOpen} />;

  // محفوظة من الأجزاء: منفتح الجزء
  if (open.juz) {
    return (
      <JuzReader
        key={open.juz}
        number={open.juz}
        startSurah={open.surah}
        startAyah={open.ayah}
        startAtEnd={open.fromEnd}
        onBack={() => setOpen(null)}
        onNext={() => setOpen({ juz: open.juz + 1 })}
        onPrevious={() => setOpen({ juz: open.juz - 1, fromEnd: true })}
      />
    );
  }

  // محفوظة من السور: منفتح السورة
  return (
    <SurahReader
      key={open.surah}
      number={open.surah}
      startAyah={open.ayah}
      startAtEnd={open.fromEnd}
      onBack={() => setOpen(null)}
      onNext={() => setOpen({ surah: open.surah + 1 })}
      onPrevious={() => setOpen({ surah: open.surah - 1, fromEnd: true })}
    />
  );
}