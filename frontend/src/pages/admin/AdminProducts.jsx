import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { deleteProduct, getProducts, getRates, readError } from "../../api/client";
import { formatPrice, formatWeight, toLabel } from "../../utils/format";
import ProductImage from "../../components/ProductImage";
import ProductForm from "./ProductForm";

function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [rates, setRates] = useState([]);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = adding, object = editing
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [message, setMessage] = useState(null);

  const load = () =>
    Promise.all([getProducts(), getRates()])
      .then(([p, r]) => {
        setProducts(p);
        setRates(r);
      })
      .catch((err) => setMessage({ type: "error", text: readError(err).message }));

  useEffect(() => {
    load();
  }, []);

  const onSaved = (saved, verb) => {
    setEditing(undefined);
    setMessage({ type: "ok", text: `${saved.name} ${verb}.` });
    load();
  };

  const onDelete = async (product) => {
    try {
      await deleteProduct(product.id);
      setProducts((list) => list.filter((p) => p.id !== product.id));
      setMessage({ type: "ok", text: `${product.name} deleted.` });
    } catch (err) {
      setMessage({ type: "error", text: readError(err).message });
    } finally {
      setConfirmDelete(null);
    }
  };

  if (!products) {
    return message ? <div className="notice notice-error">{message.text}</div> : <p className="muted">Loading products…</p>;
  }

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <p className="muted">{products.length} products</p>
        {editing === undefined && (
          <button type="button" className="btn btn-dark" onClick={() => { setEditing(null); setMessage(null); }}>
            Add product
          </button>
        )}
      </div>

      {message && (
        <div className={message.type === "ok" ? "notice notice-ok" : "notice notice-error"} role="status">
          {message.text}
        </div>
      )}

      {/* The form slides open above the table */}
      <AnimatePresence initial={false}>
        {editing !== undefined && (
          <motion.div
            key={editing ? editing.id : "new"}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden" }}
          >
            <ProductForm product={editing} rates={rates} onSaved={onSaved} onCancel={() => setEditing(undefined)} />
          </motion.div>
        )}
      </AnimatePresence>

      <table className="admin-table products-table">
        <thead>
          <tr>
            <th>Product</th><th>Metal</th><th>Weight</th><th className="num">Making</th>
            <th className="num">Stock</th><th className="num">Price today</th><th />
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <div className="product-cell">
                  <div className="table-thumb"><ProductImage product={p} /></div>
                  <div>
                    {p.name}
                    <span className="cell-sub">{toLabel(p.category)}</span>
                  </div>
                </div>
              </td>
              <td>{p.purity} {toLabel(p.metal)}</td>
              <td>{formatWeight(p.weightGrams)}</td>
              <td className="num">{formatPrice(p.priceBreakdown.makingCharges)}</td>
              <td className="num">
                <span className={p.stock <= 3 ? "stock-low" : ""}>{p.stock}</span>
              </td>
              <td className="num">{formatPrice(p.price)}</td>
              <td className="num actions-cell">
                {confirmDelete === p.id ? (
                  <span className="confirm-inline">
                    Delete for good?
                    <button type="button" className="link-btn danger" onClick={() => onDelete(p)}>Yes, delete</button>
                    <button type="button" className="link-btn" onClick={() => setConfirmDelete(null)}>Keep</button>
                  </span>
                ) : (
                  <>
                    <button type="button" className="link-btn" onClick={() => { setEditing(p); setMessage(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                      Edit
                    </button>
                    <button type="button" className="link-btn danger" onClick={() => setConfirmDelete(p.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small table-note">
        Deleting a product removes it from bags and wishlists. Past orders keep their own copy of the details.
      </p>
    </div>
  );
}

export default AdminProducts;
