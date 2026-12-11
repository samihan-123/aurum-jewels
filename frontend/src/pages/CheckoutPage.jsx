import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { checkout, demoPay, getPaymentMode, readError, verifyPayment } from "../api/client";
import { loadRazorpay } from "../utils/razorpay";
import { formatPrice, INDIAN_STATES } from "../utils/format";
import PageTransition from "../components/PageTransition";
import FormField from "../components/FormField";
import ProductImage from "../components/ProductImage";

const PHONE = /^[6-9]\d{9}$/;
const PIN = /^\d{6}$/;

// Signed-in only (wrapped in ProtectedRoute in App.jsx)
function CheckoutPage() {
  const { user } = useAuth();
  const { cart, ready, refresh } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // { type: "error" | "info", text }
  const [paying, setPaying] = useState(false);
  const [mode, setMode] = useState(null); // "RAZORPAY" | "DEMO"

  useEffect(() => {
    getPaymentMode().then(setMode).catch(() => setMode("RAZORPAY"));
  }, []);

  if (!ready) return <p className="wrap section muted">Loading your bag…</p>;
  if (cart.items.length === 0 && !paying) {
    return <Navigate to="/cart" replace />;
  }

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setMessage(null);
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Enter the full name";
    if (!PHONE.test(form.phone.trim())) next.phone = "Enter a 10-digit mobile number";
    if (!form.line1.trim()) next.line1 = "Enter the house number and street";
    if (!form.city.trim()) next.city = "Enter the city";
    if (!form.state) next.state = "Choose the state";
    if (!PIN.test(form.pincode.trim())) next.pincode = "Enter a 6-digit PIN code";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finish = async (order) => {
    await refresh(); // the bag is now empty on the server
    navigate(`/orders/${order.id}`, { replace: true, state: { justPaid: true } });
  };

  const onPay = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setPaying(true);
    setMessage(null);

    try {
      // 1. Create the order on our server (prices are locked here)
      const session = await checkout(form);

      // Demo mode: no Razorpay keys on the server
      if (session.paymentMode === "DEMO") {
        const order = await demoPay(session.orderId);
        await finish(order);
        return;
      }

      // 2. Open the Razorpay payment window
      const ready = await loadRazorpay();
      if (!ready) {
        setMessage({ type: "error", text: "The payment window couldn't load. Check your internet connection and try again." });
        setPaying(false);
        return;
      }

      const razorpay = new window.Razorpay({
        key: session.razorpayKeyId,
        order_id: session.razorpayOrderId,
        amount: session.amountInPaise,
        currency: session.currency,
        name: "Aurum Jewels",
        description: `Order #${session.orderId}`,
        prefill: { name: session.customerName, email: session.customerEmail, contact: session.customerPhone },
        theme: { color: "#0F4C4A" },
        // 3. Razorpay calls this after a successful payment
        handler: async (response) => {
          try {
            const order = await verifyPayment(session.orderId, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            await finish(order);
          } catch (err) {
            setMessage({ type: "error", text: readError(err).message });
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setMessage({ type: "info", text: "Payment cancelled. Your bag is saved, so you can try again." });
            setPaying(false);
          },
        },
      });
      razorpay.on("payment.failed", (response) => {
        setMessage({ type: "error", text: `Payment failed: ${response.error?.description || "please try another method."}` });
      });
      razorpay.open();
    } catch (err) {
      const { message: text, fields } = readError(err);
      setMessage({ type: "error", text });
      setErrors(fields);
      setPaying(false);
    }
  };

  return (
    <PageTransition>
      <div className="wrap section">
        <h1 className="section-title">Checkout</h1>
        <p className="muted">Where should we deliver your order?</p>

        <form className="checkout-layout" onSubmit={onPay} noValidate>
          <div className="checkout-form">
            <AnimatePresence>
              {message && (
                <motion.div
                  className={message.type === "error" ? "notice notice-error" : "notice notice-info"}
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {message.text}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="form-grid">
              <FormField label="Full name" name="fullName" value={form.fullName} onChange={onChange}
                error={errors.fullName} autoComplete="name" />
              <FormField label="Mobile number" name="phone" type="tel" value={form.phone} onChange={onChange}
                error={errors.phone} autoComplete="tel-national" inputMode="numeric" maxLength={10}
                hint="For delivery updates" />
              <div className="span-2">
                <FormField label="House number and street" name="line1" value={form.line1} onChange={onChange}
                  error={errors.line1} autoComplete="address-line1" />
              </div>
              <div className="span-2">
                <FormField label="Area or landmark (optional)" name="line2" value={form.line2} onChange={onChange}
                  error={errors.line2} autoComplete="address-line2" />
              </div>
              <FormField label="City" name="city" value={form.city} onChange={onChange}
                error={errors.city} autoComplete="address-level2" />
              <FormField label="State" name="state" value={form.state} onChange={onChange}
                error={errors.state} options={INDIAN_STATES} autoComplete="address-level1" />
              <FormField label="PIN code" name="pincode" value={form.pincode} onChange={onChange}
                error={errors.pincode} autoComplete="postal-code" inputMode="numeric" maxLength={6} />
            </div>
          </div>

          <aside className="summary">
            <h2>Your order</h2>
            <ul className="mini-list">
              {cart.items.map((item) => (
                <li key={item.id}>
                  <div className="mini-thumb"><ProductImage product={item.product} /></div>
                  <div>
                    <p className="mini-name">{item.product.name}</p>
                    <p className="muted small">Qty {item.quantity}</p>
                  </div>
                  <span className="mini-price">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl>
              <div><dt>Delivery</dt><dd>Free</dd></div>
              <div className="summary-total"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
            </dl>
            <button type="submit" className="btn btn-dark btn-block" disabled={paying || !mode}>
              {paying
                ? "Processing…"
                : mode === "DEMO"
                ? `Place demo order, ${formatPrice(cart.total)}`
                : `Pay ${formatPrice(cart.total)}`}
            </button>
            {mode === "DEMO" ? (
              <p className="muted small">
                Demo mode: Razorpay keys aren't set on the server, so no payment is taken.
              </p>
            ) : (
              <p className="muted small">Secure payment by Razorpay: UPI, cards and net banking.</p>
            )}
            <Link to="/cart" className="summary-link">Back to bag</Link>
          </aside>
        </form>
      </div>
    </PageTransition>
  );
}

export default CheckoutPage;
