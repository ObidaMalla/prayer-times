import { useFavorites } from "../hooks/useFavorites";
import "./FavoritesPage.css";

export default function FavoritesPage() {
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <div className="favorites">
      <h2>★ آياتي المفضلة</h2>

      {/* إذا القائمة فاضية */}
      {favorites.length === 0 && <p>لسا ما حفظت ولا آية. اكبس ☆ جنب أي آية.</p>}

      {favorites.map((ayah) => (
        <article key={ayah.id} className="favorites__card">
          <p className="favorites__text">{ayah.text}</p>
          <small>{ayah.surabName ?? ayah.surahName} • الآية {ayah.numberInSurah}</small>
          {/* نفس الدالة: موجودة، فبتنشال */}
          <button onClick={() => toggleFavorite(ayah)}>إزالة</button>
        </article>
      ))}
    </div>
  );
}