import { ReceiptIcon, ReturnIcon, ShieldIcon, TruckIcon } from "./Icons";

const POINTS = [
  { Icon: ShieldIcon, title: "BIS hallmarked", text: "Purity certified on every gold piece" },
  { Icon: ReceiptIcon, title: "Full price breakdown", text: "Weight, rate, making and GST shown" },
  { Icon: TruckIcon, title: "Free insured delivery", text: "Packed and tracked to your door" },
  { Icon: ReturnIcon, title: "15-day returns", text: "Change your mind, send it back" },
];

function TrustStrip() {
  return (
    <section className="trust">
      <ul className="wrap trust-list">
        {POINTS.map(({ Icon, title, text }) => (
          <li key={title}>
            <Icon className="trust-icon" />
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TrustStrip;
