import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { formatPrice } from "../utils/format";

// Rolls the number from its old value to its new value,
// so you can SEE the price change when the weight or metal changes.
function AnimatedPrice({ value, className }) {
  const [display, setDisplay] = useState(Number(value));
  const previous = useRef(0);

  useEffect(() => {
    const controls = animate(previous.current, Number(value), {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(latest),
    });
    previous.current = Number(value);
    return () => controls.stop();
  }, [value]);

  return <span className={className}>{formatPrice(display)}</span>;
}

export default AnimatedPrice;
