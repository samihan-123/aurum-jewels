import { useEffect, useState } from "react";
import { getAdminOrders, getAdminStats, readError } from "../../api/client";
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from "../../utils/format";
import AnimatedPrice from "../../components/AnimatedPrice";

function AdminOverview({ openTab }) {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminStats(), getAdminOrders()])
      .then(([s, orders]) => {
        setStats(s);
        setRecent(orders.slice(0, 5));
      })
      .catch((err) => setError(readError(err).message));
  }, []);

  if (error) return <div className="notice notice-error">{error}</div>;
  if (!stats) return <p className="muted">Loading…</p>;

  return (
    <div className="admin-overview">
      <div className="stat-grid">
        <div className="stat-card stat-main">
          <span className="stat-label">Revenue</span>
          <AnimatedPrice value={stats.revenue} className="stat-value" />
          <span className="stat-note">From paid, shipped and delivered orders</span>
        </div>
        <button type="button" className="stat-card stat-action" onClick={() => openTab("orders")}>
          <span className="stat-label">Waiting to ship</span>
          <span className="stat-value">{stats.ordersToShip}</span>
          <span className="stat-note">{stats.totalOrders} orders in total</span>
        </button>
        <div className="stat-card">
          <span className="stat-label">Customers</span>
          <span className="stat-value">{stats.customers}</span>
          <span className="stat-note">Registered accounts</span>
        </div>
        <button type="button" className="stat-card stat-action" onClick={() => openTab("products")}>
          <span className="stat-label">Low stock</span>
          <span className={stats.lowStockProducts > 0 ? "stat-value warn" : "stat-value"}>{stats.lowStockProducts}</span>
          <span className="stat-note">of {stats.products} products have 3 or fewer left</span>
        </button>
      </div>

      <div className="admin-panel">
        <div className="panel-head">
          <h2 className="sub-title">Latest orders</h2>
          <button type="button" className="link-btn" onClick={() => openTab("orders")}>See all orders</button>
        </div>
        {recent.length === 0 ? (
          <p className="muted">No orders yet. They'll appear here as soon as a customer pays.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customerName}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td><span className={`status-badge ${o.status.toLowerCase()}`}>{ORDER_STATUS_LABELS[o.status]}</span></td>
                  <td className="num">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminOverview;
