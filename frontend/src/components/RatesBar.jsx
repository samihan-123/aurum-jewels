import { useEffect, useState } from "react";
import { getRates } from "../api/client";
import { formatPrice, toLabel } from "../utils/format";

// Thin strip at the very top with today's rates from the backend
function RatesBar() {
  const [rates, setRates] = useState([]);

  useEffect(() => {
    getRates().then(setRates).catch(() => setRates([]));
  }, []);

  return (
    <div className="rates-bar">
      <div className="wrap rates-inner">
        <span className="rates-title">Today's rates per gram</span>
        <ul className="rates-list">
          {rates.map((r) => (
            <li key={r.id}>
              {r.purity} {toLabel(r.metal)} <strong>{formatPrice(r.ratePerGram)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default RatesBar;
