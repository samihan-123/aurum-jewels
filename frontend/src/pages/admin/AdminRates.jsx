import { useEffect, useState } from "react";
import { getRates, readError, updateRate } from "../../api/client";
import { formatDate, formatPrice, toLabel } from "../../utils/format";

// Change today's price per gram. Every product with that metal + purity re-prices instantly.
function AdminRates() {
  const [rates, setRates] = useState(null);
  const [drafts, setDrafts] = useState({}); // what's typed in each box, by rate id
  const [savingId, setSavingId] = useState(null);
  const [messages, setMessages] = useState({}); // per-row feedback

  useEffect(() => {
    getRates()
      .then((list) => {
        setRates(list);
        setDrafts(Object.fromEntries(list.map((r) => [r.id, String(r.ratePerGram)])));
      })
      .catch((err) => setMessages({ all: readError(err).message }));
  }, []);

  const save = async (rate) => {
    const value = Number(drafts[rate.id]);
    if (!value || value <= 0) {
      setMessages({ ...messages, [rate.id]: { type: "error", text: "Enter a rate above 0" } });
      return;
    }
    setSavingId(rate.id);
    try {
      const updated = await updateRate(rate.id, value);
      setRates((list) => list.map((r) => (r.id === updated.id ? updated : r)));
      setMessages({ ...messages, [rate.id]: { type: "ok", text: "Saved. Prices updated." } });
    } catch (err) {
      setMessages({ ...messages, [rate.id]: { type: "error", text: readError(err).message } });
    } finally {
      setSavingId(null);
    }
  };

  if (messages.all) return <div className="notice notice-error">{messages.all}</div>;
  if (!rates) return <p className="muted">Loading rates…</p>;

  return (
    <div className="admin-panel">
      <p className="muted panel-intro">
        Product prices are worked out from these rates, so changing a rate re-prices every matching piece in the shop
        and in customers' bags. Orders that are already paid keep their price.
      </p>
      <table className="admin-table rates-table">
        <thead>
          <tr><th>Metal</th><th>Purity</th><th>Rate per gram (₹)</th><th>Last changed</th><th /></tr>
        </thead>
        <tbody>
          {rates.map((r) => {
            const changed = drafts[r.id] !== String(r.ratePerGram);
            const msg = messages[r.id];
            return (
              <tr key={r.id}>
                <td>{toLabel(r.metal)}</td>
                <td>{r.purity}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="rate-input"
                    value={drafts[r.id] ?? ""}
                    onChange={(e) => {
                      setDrafts({ ...drafts, [r.id]: e.target.value });
                      setMessages({ ...messages, [r.id]: null });
                    }}
                    aria-label={`Rate for ${r.purity} ${toLabel(r.metal)}`}
                  />
                  {msg && <span className={msg.type === "ok" ? "cell-ok" : "cell-error"}>{msg.text}</span>}
                </td>
                <td>
                  {formatDate(r.updatedAt)}
                  <span className="cell-sub">Now {formatPrice(r.ratePerGram)}/g</span>
                </td>
                <td className="num">
                  <button type="button" className="btn btn-dark btn-sm" disabled={!changed || savingId === r.id} onClick={() => save(r)}>
                    {savingId === r.id ? "Saving…" : "Save"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AdminRates;
