import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { readError } from "../api/client";
import { formatPrice, specLine } from "../utils/format";
import PageTransition from "../components/PageTransition";
import ProductImage from "../components/ProductImage";
import QuantityStepper from "../components/QuantityStepper";
import AnimatedPrice from "../components/AnimatedPrice";

// Signed-in only (wrapped in ProtectedRoute in App.jsx)
function CartPage() {
  const { cart, ready, updateQuantity, removeFromCart } = useCart();
  const [busyId, setBusyId] = useState(null); // which line is saving
  const [error, setError] = useState("");

  const run = async (itemId, action) => {
    setBusyId(itemId);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(readError(err).message);
    } finally {
      setBusyId(null);
    }
  };

  if (!ready) {
    return <p className="wrap section muted">Loading your bag…</p>;
  }

  if (cart.items.length === 0) {
    return (
      <PageTransition>
        <div className="wrap section empty">
          <h1 className="section-title">Your bag is empty</h1>
          <p>Browse the collection and add the pieces you like.</p>
          <Link to="/" className="btn btn-dark">Shop jewellery</Link>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="wrap section">
        <h1 className="section-title">Your bag</h1>
        <p className="muted">
          {cart.itemCount} {cart.itemCount === 1 ? "piece" : "pieces"}
        </p>

        {error && <div className="notice notice-error cart-notice" role="alert">{error}</div>}

        <div className="cart-layout">
          <ul className="cart-list">
            <AnimatePresence initial={false}>
              {cart.items.map((item) => {
                const p = item.product;
                const busy = busyId === item.id;
                return (
                  // Removed lines shrink away instead of vanishing
                  <motion.li
                    key={item.id}
                    layout
                    className={busy ? "cart-line is-busy" : "cart-line"}
                    exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Link to={`/products/${p.id}`} className="cart-thumb">
                      <ProductImage product={p} />
                    </Link>

                    <div className="cart-info">
                      <Link to={`/products/${p.id}`} className="cart-name">{p.name}</Link>
                      <p className="muted small">{specLine(p)}</p>
                      <p className="muted small">{formatPrice(p.price)} each</p>
                      <div className="cart-controls">
                        <QuantityStepper
                          value={item.quantity}
                          max={Math.min(10, p.stock)}
                          disabled={busy}
                          label={`Quantity of ${p.name}`}
                          onChange={(q) => run(item.id, () => updateQuantity(item.id, q))}
                        />
                        <button
                          type="button"
                          className="link-btn"
                          disabled={busy}
                          onClick={() => run(item.id, () => removeFromCart(item.id))}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="cart-line-total">
                      <AnimatedPrice value={item.lineTotal} />
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <aside className="summary">
            <h2>Order summary</h2>
            <dl>
              <div><dt>Items ({cart.itemCount})</dt><dd>{formatPrice(cart.total)}</dd></div>
              <div><dt>Delivery</dt><dd>Free</dd></div>
              <div className="summary-total">
                <dt>Total</dt>
                <dd><AnimatedPrice value={cart.total} /></dd>
              </div>
            </dl>
            <p className="muted small">Includes 3% GST. Prices follow today's metal rate.</p>
            <Link to="/checkout" className="btn btn-dark btn-block">Go to checkout</Link>
            <Link to="/" className="summary-link">Continue shopping</Link>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}

export default CartPage;
