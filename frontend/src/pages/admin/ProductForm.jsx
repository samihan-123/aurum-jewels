import { useMemo, useState } from "react";
import { createProduct, readError, updateProduct } from "../../api/client";
import { CATEGORIES, METALS, formatPrice, toLabel } from "../../utils/format";
import FormField from "../../components/FormField";
import ProductImage from "../../components/ProductImage";

const EMPTY = {
  name: "", description: "", category: "RINGS", metal: "GOLD", purity: "",
  weightGrams: "", makingCharges: "", stock: "", imageUrl: "",
};

/**
 * Add or edit a product. "product" is null when adding.
 * Shows a live preview of the picture and the price the customer will see.
 */
function ProductForm({ product, rates, onSaved, onCancel }) {
  const [form, setForm] = useState(() =>
    product
      ? {
          name: product.name,
          description: product.description || "",
          category: product.category,
          metal: product.metal,
          purity: product.purity,
          weightGrams: String(Number(product.weightGrams)),
          makingCharges: String(Number(product.priceBreakdown.makingCharges)),
          stock: String(product.stock),
          // The sample products use placeholder links; show those as "no photo"
          imageUrl: product.imageUrl && !product.imageUrl.includes("placehold.co") ? product.imageUrl : "",
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Only offer purities that have a rate for the chosen metal
  const purities = rates.filter((r) => r.metal === form.metal).map((r) => r.purity);
  const rate = rates.find((r) => r.metal === form.metal && r.purity === form.purity);

  // Same formula as the backend's PricingService, for a live preview
  const preview = useMemo(() => {
    const w = Number(form.weightGrams);
    const m = Number(form.makingCharges);
    if (!rate || !w || w <= 0 || Number.isNaN(m)) return null;
    const metalValue = w * Number(rate.ratePerGram);
    return Math.round((metalValue + m) * 1.03);
  }, [form.weightGrams, form.makingCharges, rate]);

  const set = (name, value) => {
    const next = { ...form, [name]: value };
    // Changing the metal resets purity if the old one doesn't exist for the new metal
    if (name === "metal" && !rates.some((r) => r.metal === value && r.purity === form.purity)) {
      next.purity = "";
    }
    setForm(next);
    setErrors({ ...errors, [name]: "" });
    setFormError("");
  };
  const onChange = (e) => set(e.target.name, e.target.value);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter a name";
    if (!form.purity) e.purity = "Choose a purity";
    if (!(Number(form.weightGrams) > 0)) e.weightGrams = "Enter the weight in grams, above 0";
    if (form.makingCharges === "" || Number(form.makingCharges) < 0) e.makingCharges = "Enter 0 or more";
    if (form.stock === "" || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) e.stock = "Enter a whole number, 0 or more";
    if (form.imageUrl && !/^https?:\/\//.test(form.imageUrl.trim())) e.imageUrl = "Paste a link starting with https://";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      metal: form.metal,
      purity: form.purity,
      weightGrams: Number(form.weightGrams),
      makingCharges: Number(form.makingCharges),
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim() || null,
    };
    try {
      const saved = product ? await updateProduct(product.id, body) : await createProduct(body);
      onSaved(saved, product ? "updated" : "added");
    } catch (err) {
      const { message, fields } = readError(err);
      setFormError(message);
      setErrors(fields);
      setSaving(false);
    }
  };

  return (
    <form className="product-form" onSubmit={onSubmit} noValidate>
      <div className="product-form-head">
        <h2 className="sub-title">{product ? `Edit ${product.name}` : "Add a product"}</h2>
      </div>

      {formError && <div className="notice notice-error" role="alert">{formError}</div>}

      <div className="product-form-grid">
        <div className="form-grid">
          <div className="span-2">
            <FormField label="Name" name="name" value={form.name} onChange={onChange} error={errors.name} />
          </div>
          <FormField label="Category" name="category" value={form.category} onChange={onChange}
            options={CATEGORIES} optionLabel={toLabel} error={errors.category} />
          <FormField label="Metal" name="metal" value={form.metal} onChange={onChange}
            options={METALS} optionLabel={toLabel} error={errors.metal} />
          <FormField label="Purity" name="purity" value={form.purity} onChange={onChange}
            options={purities} error={errors.purity}
            hint={purities.length === 0 ? "No rates for this metal yet" : "Only purities with a rate are listed"} />
          <FormField label="Weight (grams)" name="weightGrams" type="number" value={form.weightGrams}
            onChange={onChange} error={errors.weightGrams} inputMode="decimal" />
          <FormField label="Making charges (₹)" name="makingCharges" type="number" value={form.makingCharges}
            onChange={onChange} error={errors.makingCharges} inputMode="decimal" />
          <FormField label="Pieces in stock" name="stock" type="number" value={form.stock}
            onChange={onChange} error={errors.stock} inputMode="numeric" />
          <div className="span-2">
            <FormField label="Photo link (optional)" name="imageUrl" value={form.imageUrl} onChange={onChange}
              error={errors.imageUrl} hint="Paste an https:// image link. Leave empty to use the drawn picture." />
          </div>
          <div className="span-2 form-field">
            <label htmlFor="field-description">Description</label>
            <textarea id="field-description" name="description" rows={3} value={form.description} onChange={onChange} />
          </div>
        </div>

        <aside className="product-preview">
          <div className="preview-img">
            <ProductImage product={{ name: form.name || "Preview", category: form.category, metal: form.metal, imageUrl: form.imageUrl }} />
          </div>
          <p className="mini-name">{form.name || "Product name"}</p>
          <p className="muted small">
            {form.purity || "Purity"} {toLabel(form.metal)}, {form.weightGrams || 0} g
          </p>
          <p className="preview-price">{preview ? formatPrice(preview) : "—"}</p>
          <p className="muted small">
            {rate
              ? `Weight × ${formatPrice(rate.ratePerGram)}/g + making, plus 3% GST`
              : "Choose a purity to see the price"}
          </p>
        </aside>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-dark" disabled={saving}>
          {saving ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
