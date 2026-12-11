import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getOrder } from "../api/client";
import { formatDate, formatPrice, formatWeight, ORDER_STATUS_LABELS, toLabel } from "../utils/format";
import PageTransition from "../components/PageTransition";
import ProductImage from "../components/ProductImage";
import OrderSteps from "../components/OrderSteps";

// Signed-in only. Also the "thank you" page right after payment (state.justPaid).
function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const justPaid = location.state?.justPaid;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrder(id)
      .then(setOrder)
      .catch((err) =>
        setError(err.response?.status === 404 ? "We couldn't find this order." : "This order couldn't be loaded. Try again.")
      );
  }, [id]);

  if (error) {
    return (
      <div className="wrap section empty">
        <p>{error}</p>
        <Link to="/orders" className="btn btn-dark">See my orders</Link>
      </div>
    );
  }
  if (!order) return <p className="wrap section muted">Loading your order…</p>;

  const a = order.shippingAddress;

  return (
    <PageTransition>
      <div className="wrap section order-detail">
        {justPaid && (
          <motion.div
            className="thanks"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1>Thank you, {order.customerName.split(" ")[0]}!</h1>
            <p>Your order is confirmed. You can find it in My orders at any time.</p>
          </motion.div>
        )}

        <div className="order-head">
          <div>
            <h2 className="section-title">Order #{order.id}</h2>
            <p className="muted">Placed {formatDate(order.createdAt)}</p>
          </div>
          <span className={`status-badge ${order.status.toLowerCase()}`}>{ORDER_STATUS_LABELS[order.status]}</span>
        </div>

        <OrderSteps status={order.status} />

        <div className="order-grid">
          <section>
            <h3 className="sub-title">Items</h3>
            <ul className="order-items">
              {order.items.map((item, i) => (
                <li key={i}>
                  <div className="mini-thumb">
                    <ProductImage
                      product={{ name: item.productName, category: item.category, metal: item.metal, imageUrl: item.imageUrl }}
                    />
                  </div>
                  <div>
                    {item.productId ? (
                      <Link to={`/products/${item.productId}`} className="mini-name">{item.productName}</Link>
                    ) : (
                      <p className="mini-name">{item.productName}</p>
                    )}
                    <p className="muted small">
                      {item.purity} {item.metal && toLabel(item.metal)}, {formatWeight(item.weightGrams)}, qty {item.quantity}
                    </p>
                    <p className="muted small">{formatPrice(item.unitPrice)} each, price at time of order</p>
                  </div>
                  <span className="mini-price">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="order-total">
              <span>Total paid</span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </section>

          <aside className="order-side">
            <div className="account-card">
              <h3 className="sub-title">Delivery address</h3>
              <address>
                {a.fullName}<br />
                {a.line1}<br />
                {a.line2 && <>{a.line2}<br /></>}
                {a.city}, {a.state} {a.pincode}<br />
                Phone {a.phone}
              </address>
            </div>
            <div className="account-card">
              <h3 className="sub-title">Payment</h3>
              <p className="small">Paid {formatDate(order.paidAt)}</p>
              <p className="muted small">Reference {order.paymentId}</p>
            </div>
          </aside>
        </div>

        <div className="order-actions">
          <Link to="/orders" className="btn btn-outline">All my orders</Link>
          <Link to="/" className="btn btn-dark">Continue shopping</Link>
        </div>
      </div>
    </PageTransition>
  );
}

export default OrderDetailPage;
