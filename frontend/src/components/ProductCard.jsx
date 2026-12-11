import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useWishlist } from "../context/WishlistContext";
import { formatPrice, specLine } from "../utils/format";
import { HeartIcon } from "./Icons";
import ProductImage from "./ProductImage";

function ProductCard({ product }) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="pc-media">
        <ProductImage product={product} />
        {product.stock > 0 && product.stock <= 3 && (
          <span className="pc-tag">Only {product.stock} left</span>
        )}
      </Link>

      {/* Heart pops when tapped, so you can see it was saved */}
      <motion.button
        type="button"
        className={saved ? "pc-wish saved" : "pc-wish"}
        onClick={() => toggle(product.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        whileTap={{ scale: 0.8 }}
      >
        <motion.span
          key={saved ? "on" : "off"}
          initial={{ scale: saved ? 0.4 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className="pc-wish-icon"
        >
          <HeartIcon filled={saved} />
        </motion.span>
      </motion.button>

      <div className="pc-body">
        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>
        <p className="pc-spec">{specLine(product)}</p>
        <p className="pc-price">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}

export default ProductCard;
