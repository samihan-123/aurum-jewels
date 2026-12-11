import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getRates } from "../api/client";
import { formatPrice, toLabel } from "../utils/format";
import AnimatedPrice from "./AnimatedPrice";

// Used only if the backend isn't reachable, so the calculator still works
const FALLBACK_RATES = [
  { id: 1, metal: "GOLD", purity: "22K", ratePerGram: 7200 },
  { id: 2, metal: "GOLD", purity: "18K", ratePerGram: 5900 },
  { id: 5, metal: "SILVER", purity: "925", ratePerGram: 95 },
];

const MAKING_PERCENT = 12; // a typical estimate, for this demo calculator only
const GST_PERCENT = 3;

function Hero() {
  const [rates, setRates] = useState(FALLBACK_RATES);
  const [rateId, setRateId] = useState(FALLBACK_RATES[0].id);
  const [weight, setWeight] = useState(10);

  useEffect(() => {
    getRates()
      .then((data) => {
        if (data.length > 0) {
          setRates(data);
          setRateId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const rate = rates.find((r) => r.id === Number(rateId)) || rates[0];

  // useMemo: only recalculate when the rate or weight changes
  const price = useMemo(() => {
    const metalValue = weight * Number(rate.ratePerGram);
    const making = (metalValue * MAKING_PERCENT) / 100;
    const gst = ((metalValue + making) * GST_PERCENT) / 100;
    return { metalValue, making, gst, total: metalValue + making + gst };
  }, [rate, weight]);

  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h1>Gold priced by the gram, in plain sight.</h1>
          <p>
            Every piece shows its weight, today's metal rate, making charges and GST. No hidden
            mark-ups, no surprises at the counter.
          </p>
          <div className="hero-actions">
            <a href="#shop" className="btn btn-gold">Shop the collection</a>
            <Link to="/?category=NECKLACES" className="btn btn-ghost">See necklaces</Link>
          </div>
        </motion.div>

        {/* The calculator: the one thing that makes this shop different */}
        <motion.div
          className="calc"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
        >
          <h2 className="calc-title">Work out a price</h2>

          <label className="field">
            <span>Metal</span>
            <select value={rateId} onChange={(e) => setRateId(Number(e.target.value))}>
              {rates.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.purity} {toLabel(r.metal)} ({formatPrice(r.ratePerGram)}/g)
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>
              Weight <strong>{weight} g</strong>
            </span>
            <input
              type="range"
              min="1"
              max="50"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              style={{ "--fill": `${((weight - 1) / 49) * 100}%` }}
            />
          </label>

          <dl className="calc-lines">
            <div><dt>Metal value</dt><dd>{formatPrice(price.metalValue)}</dd></div>
            <div><dt>Making charges (about {MAKING_PERCENT}%)</dt><dd>{formatPrice(price.making)}</dd></div>
            <div><dt>GST ({GST_PERCENT}%)</dt><dd>{formatPrice(price.gst)}</dd></div>
          </dl>

          <div className="calc-total">
            <span>You pay</span>
            <AnimatedPrice value={price.total} className="calc-total-value" />
          </div>
          <p className="calc-note">Each product sets its own making charge. This is an estimate.</p>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
