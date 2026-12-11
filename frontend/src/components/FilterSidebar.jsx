import { CATEGORIES, METALS, METAL_COLORS, toLabel } from "../utils/format";

// The filter panel. On desktop it sits on the left; on mobile HomePage
// shows it as a slide-in drawer. It only shows controls: HomePage owns the state.
function FilterSidebar({ filters, onChange, onClear }) {
  const set = (field, value) => onChange({ ...filters, [field]: value });

  return (
    <div className="filters">
      <div className="filters-head">
        <h2>Filters</h2>
        <button type="button" className="link-btn" onClick={onClear}>Clear all</button>
      </div>

      <fieldset className="filter-group">
        <legend>Category</legend>
        {["", ...CATEGORIES].map((cat) => (
          <label key={cat || "all"} className="option">
            <input
              type="radio"
              name="category"
              checked={filters.category === cat}
              onChange={() => set("category", cat)}
            />
            <span>{cat ? toLabel(cat) : "All categories"}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Metal</legend>
        {["", ...METALS].map((metal) => (
          <label key={metal || "all"} className="option">
            <input
              type="radio"
              name="metal"
              checked={filters.metal === metal}
              onChange={() => set("metal", metal)}
            />
            {metal ? (
              <span
                className="swatch"
                style={{
                  background: `linear-gradient(135deg, ${METAL_COLORS[metal][0]}, ${METAL_COLORS[metal][1]} 55%, ${METAL_COLORS[metal][2]})`,
                }}
              />
            ) : (
              <span className="swatch swatch-all" />
            )}
            <span>{metal ? toLabel(metal) : "All metals"}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

export default FilterSidebar;
