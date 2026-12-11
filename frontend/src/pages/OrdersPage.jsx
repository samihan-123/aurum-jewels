import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders, readError } from "../api/client";
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from "../utils/format";
import PageTransition from "../components/PageTransition";

// Signed-in only: list of the user's orders, newest first
function OrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(readError(err).message));
  }, []);

  if (error) return <div className="wrap section"><div className="notice notice-error">{error}</div></div>;
  if (!orders) return <p className="wrap section muted">Loading your orders…</p>;

  return (
    <PageTransition>
      <div className="wrap section">
        <h1 className="section-title">My orders</h1>

        {orders.length === 0 ? (
          <div className="empty">
            <p>You haven't placed any orders yet.</p>
            <Link to="/" className="btn btn-dark">Start shopping</Link>
          </div>
        ) : (
          <ul className="orders-list">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to={`/orders/${o.id}`} className="order-row">
                  <div>
                    <strong>Order #{o.id}</strong>
                    <p className="muted small">
                      {formatDate(o.createdAt)}, {o.itemCount} {o.itemCount === 1 ? "piece" : "pieces"}
                    </p>
                    <p className="small order-names">{o.items.map((i) => i.productName).join(", ")}</p>
                  </div>
                  <div className="order-row-end">
                    <span className={`status-badge ${o.status.toLowerCase()}`}>{ORDER_STATUS_LABELS[o.status]}</span>
                    <strong>{formatPrice(o.total)}</strong>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageTransition>
  );
}

export default OrdersPage;
