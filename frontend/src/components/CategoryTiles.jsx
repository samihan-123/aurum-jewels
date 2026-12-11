import { Link } from "react-router-dom";
import JewelArt from "./JewelArt";

const TILES = [
  { category: "RINGS", title: "Rings", note: "Bands and solitaires", metal: "GOLD", art: "Diamond ring" },
  { category: "NECKLACES", title: "Necklaces", note: "Chains to temple sets", metal: "GOLD", art: "Temple necklace" },
  { category: "EARRINGS", title: "Earrings", note: "Jhumkas, studs, hoops", metal: "GOLD", art: "Jhumka" },
  { category: "BANGLES", title: "Bangles", note: "Pairs, kadas, bracelets", metal: "ROSE_GOLD", art: "Bangles" },
];

function CategoryTiles() {
  return (
    <section className="wrap section">
      <h2 className="section-title">Shop by category</h2>
      <div className="tiles">
        {TILES.map((t) => (
          <Link key={t.category} to={`/?category=${t.category}`} className="tile">
            <div className="tile-art">
              <JewelArt category={t.category} metal={t.metal} name={t.art} />
            </div>
            <div className="tile-text">
              <h3>{t.title}</h3>
              <p>{t.note}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CategoryTiles;
