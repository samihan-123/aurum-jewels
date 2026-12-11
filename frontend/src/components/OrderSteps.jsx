import { motion } from "framer-motion";

// Confirmed -> Shipped -> Delivered progress line. Cancelled orders show a single label.
const STEPS = [
  { status: "PAID", label: "Confirmed" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "DELIVERED", label: "Delivered" },
];

function OrderSteps({ status }) {
  if (status === "CANCELLED") {
    return <p className="status-badge cancelled">This order was cancelled.</p>;
  }
  const current = STEPS.findIndex((s) => s.status === status);

  return (
    <ol className="order-steps">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step.status} className={done ? "done" : ""}>
            <span className="step-dot" aria-hidden="true">
              {done && (
                <motion.svg viewBox="0 0 24 24" width="14" height="14">
                  <motion.path
                    d="M5 12l5 5 9-10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, delay: 0.2 + i * 0.25 }}
                  />
                </motion.svg>
              )}
            </span>
            <span className="step-label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default OrderSteps;
