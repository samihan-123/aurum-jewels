import { Fragment, useEffect, useState } from "react";
import { getAdminOrders, readError, updateOrderStatus } from "../../api/client";
import { formatDate, formatPrice, formatWeight, ORDER_STATUS_LABELS, toLabel } from "../../utils/format";

const FILTERS = [
  { value: "", label: "All" },
  { value: "PAID", label: "To ship" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

// The buttons each status offers. Must match AdminService.ALLOWED in the backend.
const ACTIONS = {
  PAID: [
    { to: "SHIPPED", label: "Mark as shipped", style: "btn-dark" },
    { to: "CANCELLED", label: "Cancel order", style: "btn-outline danger" },
  ],
  SHIPPED: [{ to: "DELIVERED", label: "Mark as delivered", style: "btn-dark" }],
};

function AdminOrders() {
  const [filter, setFilter] = useState("");
  const [orders, setOrders] = useState(null);
  const [openId, setOpenId] = useState(null);      // which row is expanded
  const [confirmCancel, setConfirmCancel] = useState(null); // order id waiting for "Yes, cancel"
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setOrders(null);
    getAdminOrders(filter)
      .then(setOrders)
      .catch((err) => setMessage({ type: "error", text: readError(err).message }));
  }, [filter]);

  const changeStatus = async (order, to) => {
    setBusyId(order.id);
    setMessage(null);
    try {
      const updated = await updateOrderStatus(order.id, to);
      // Replace the order in the list, or drop it if it no longer matches the filter
      setOrders((list) =>
        list.map((o) => (o.id === updated.id ? updated : o)).filter((o) => !filter || o.status === filter)
      );
      setMessage({ type: "ok", text: `Order #${order.id} is now ${ORDER_STATUS_LABELS[to].toLowerCase()}.` });
    } catch (err) {
      setMessage({ type: "error", text: readError(err).message });
    } finally {
      setBusyId(null);
      setConfirmCancel(null);
    }
  };

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div className="chip-row" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f.value || "all"}
              type="button"
              className={filter === f.value ? "chip active-solid" : "chip"}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className={message.type === "ok" ? "notice notice-ok" : "notice notice-error"} role="status">
          {message.text}
        </div>
      )}

      {!orders ? (
        <p className="muted">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="muted">No orders here.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Status</th><th className="num">Total</th><th />
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const open = openId === o.id;
              const a = o.shippingAddress;
              return (
                <Fragment key={o.id}>
                  <tr className={open ? "row-open" : ""}>
                    <td>#{o.id}</td>
                    <td>
                      {o.customerName}
                      <span className="cell-sub">{o.customerEmail}</span>
                    </td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{o.itemCount}</td>
                    <td><span className={`status-badge ${o.status.toLowerCase()}`}>{ORDER_STATUS_LABELS[o.status]}</span></td>
                    <td className="num">{formatPrice(o.total)}</td>
                    <td className="num">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => setOpenId(open ? null : o.id)}
                        aria-expanded={open}
                      >
                        {open ? "Hide" : "Details"}
                      </button>
                    </td>
                  </tr>

                  {open && (
                    <tr className="row-details">
                      <td colSpan={7}>
                        <div className="details-grid">
                          <div>
                            <h3 className="sub-title">Items</h3>
                            <ul className="plain-list">
                              {o.items.map((i, idx) => (
                                <li key={idx}>
                                  {i.quantity} × {i.productName}
                                  <span className="cell-sub">
                                    {i.purity} {i.metal && toLabel(i.metal)}, {formatWeight(i.weightGrams)}, {formatPrice(i.unitPrice)} each
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h3 className="sub-title">Ship to</h3>
                            <address>
                              {a.fullName}, {a.phone}<br />
                              {a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />
                              {a.city}, {a.state} {a.pincode}
                            </address>
                            <p className="cell-sub">Payment {o.paymentId}</p>
                          </div>
                          <div className="details-actions">
                            {confirmCancel === o.id ? (
                              <>
                                <p className="small">
                                  Cancel order #{o.id}? The pieces go back into stock. Refund the payment from the Razorpay dashboard.
                                </p>
                                <button type="button" className="btn btn-outline danger" disabled={busyId === o.id}
                                  onClick={() => changeStatus(o, "CANCELLED")}>
                                  Yes, cancel order
                                </button>
                                <button type="button" className="btn btn-outline" onClick={() => setConfirmCancel(null)}>
                                  Keep order
                                </button>
                              </>
                            ) : (
                              (ACTIONS[o.status] || []).map((act) => (
                                <button
                                  key={act.to}
                                  type="button"
                                  className={`btn ${act.style}`}
                                  disabled={busyId === o.id}
                                  onClick={() => (act.to === "CANCELLED" ? setConfirmCancel(o.id) : changeStatus(o, act.to))}
                                >
                                  {act.label}
                                </button>
                              ))
                            )}
                            {!ACTIONS[o.status] && <p className="muted small">No further steps for this order.</p>}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminOrders;
