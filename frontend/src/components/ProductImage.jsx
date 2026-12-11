import { useState } from "react";
import JewelArt from "./JewelArt";

// Shows the real photo if there is one, otherwise the drawn illustration.
// If a photo link is broken, it falls back to the illustration too.
function ProductImage({ product }) {
  const [broken, setBroken] = useState(false);
  const url = product.imageUrl;
  const hasPhoto = url && !url.includes("placehold.co") && !broken;

  return (
    <div className="product-image">
      {hasPhoto ? (
        <img src={url} alt={product.name} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <JewelArt category={product.category} metal={product.metal} name={product.name} />
      )}
    </div>
  );
}

export default ProductImage;
