import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { getProduct, getProducts, readError } from "../api/client";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import QuantityStepper from "../components/QuantityStepper";
import { formatPrice, formatWeight, toLabel } from "../utils/format";
import PageTransition from "../components/PageTransition";
import AnimatedPrice from "../components/AnimatedPrice";
import ProductImage from "../components/ProductImage";
import ProductCard from "../components/ProductCard";
import { HeartIcon } from "../components/Icons";

function ProductDetailPage() {
  const { id } = useParams();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [bagMessage, setBagMessage] = useState(null); // { type: "ok" | "error", text }
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setProduct(null);
    setError("");
    setQuantity(1);
    setBagMessage(null);
    getProduct(id)
      .then((p) => {
        setProduct(p);
        // "You may also like": other pieces from the same category
        return getProducts({ category: p.category });
      })
      .then((list) => setSimilar(list.filter((x) => String(x.id) !== String(id)).slice(0, 4)))
      .catch((err) =>
        setError(
          err.response?.status === 404
            ? "This piece isn't in the collection any more."
            : "We couldn't load this piece. Check that the backend is running, then refresh."
        )
      );
  }, [id]);

  if (error) {
    return (
      <PageTransition>
        <div className="wrap section empty">
          <p>{error}</p>
          <Link to="/" className="btn btn-dark">Back to the shop</Link>
        </div>
      </PageTransition>
    );
  }

  if (!product) {
    return (
      <div className="wrap section detail">
        <div className="detail-media shimmer" />
        <div>
          <div className="sk-line shimmer" />
          <div className="sk-line short shimmer" />
          <div className="sk-line medium shimmer" />
        </div>
      </div>
    );
  }

  const b = product.priceBreakdown;
  const saved = has(product.id);

  const onAddToBag = async () => {
    // Guests sign in first, then come back to this page
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setAdding(true);
    setBagMessage(null);
    try {
      await addToCart(product.id, quantity);
      setBagMessage({ type: "ok", text: `Added ${quantity} to your bag.` });
    } catch (err) {
      setBagMessage({ type: "error", text: readError(err).message });
    } finally {
      setAdding(false);
    }
  };

  return (
    <PageTransition>
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/?category=${product.category}`}>{toLabel(product.category)}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      <section className="wrap section detail">
        <div className="detail-media">
          <ProductImage product={product} />
        </div>

        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="detail-spec">
            {product.purity} {toLabel(product.metal)}, {formatWeight(product.weightGrams)}
          </p>

          <div className="detail-price-row">
            <AnimatedPrice value={product.price} className="detail-price" />
            <span className="muted">incl. 3% GST</span>
          </div>

          <p className={product.stock > 0 ? "stock in" : "stock out"}>
            {product.stock > 3
              ? "In stock, ships in 2 days"
              : product.stock > 0
              ? `Only ${product.stock} left`
              : "Out of stock"}
          </p>

          <div className="detail-actions">
            {product.stock > 0 && (
              <QuantityStepper value={quantity} onChange={setQuantity} max={Math.min(10, product.stock)} />
            )}
            <motion.button
              type="button"
              className="btn btn-dark btn-grow"
              onClick={onAddToBag}
              disabled={adding || product.stock <= 0}
              whileTap={{ scale: 0.97 }}
            >
              {product.stock <= 0 ? "Out of stock" : adding ? "Adding…" : "Add to bag"}
            </motion.button>
            <motion.button
              type="button"
              className={saved ? "btn btn-outline wish-btn saved" : "btn btn-outline wish-btn"}
              onClick={() => toggle(product.id)}
              aria-pressed={saved}
              whileTap={{ scale: 0.94 }}
            >
              <HeartIcon filled={saved} /> {saved ? "Saved" : "Save"}
            </motion.button>
          </div>

          <AnimatePresence>
            {bagMessage && (
              <motion.p
                key={bagMessage.text}
                className={bagMessage.type === "ok" ? "bag-message ok" : "bag-message error"}
                role="status"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {bagMessage.text}{" "}
                {bagMessage.type === "ok" && <Link to="/cart">View bag</Link>}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="breakdown">
            <h2>How this price is made</h2>
            <dl>
              <div>
                <dt>Metal value <small>{formatWeight(product.weightGrams)} × {formatPrice(b.ratePerGram)}/g</small></dt>
                <dd>{formatPrice(b.metalValue)}</dd>
              </div>
              <div><dt>Making charges</dt><dd>{formatPrice(b.makingCharges)}</dd></div>
              <div><dt>GST (3%)</dt><dd>{formatPrice(b.gst)}</dd></div>
              <div className="breakdown-total"><dt>Total</dt><dd>{formatPrice(b.total)}</dd></div>
            </dl>
            <p className="muted small">Prices follow today's metal rate, so they can change daily.</p>
          </div>

          <p className="detail-desc">{product.description}</p>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="wrap section">
          <h2 className="section-title">More {toLabel(product.category).toLowerCase()}</h2>
          <div className="grid grid-4">
            {similar.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </PageTransition>
  );
}

export default ProductDetailPage;
