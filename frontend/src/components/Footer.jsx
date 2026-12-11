import { Link } from "react-router-dom";
import { CATEGORIES, toLabel } from "../utils/format";
import { LogoMark } from "./Icons";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Link to="/" className="logo logo-light">
            <LogoMark />
            <span>Aurum Jewels</span>
          </Link>
          <p>Gold, silver and diamond jewellery with the full price shown on every piece.</p>
        </div>

        <div>
          <h3>Shop</h3>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c}><Link to={`/?category=${c}`}>{toLabel(c)}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3>How pricing works</h3>
          <p className="footer-formula">
            Weight × today's rate
            <br />+ making charges
            <br />+ 3% GST
          </p>
        </div>

        <div>
          <h3>About this project</h3>
          <p>A full-stack portfolio project built with React and Spring Boot.</p>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Aurum Jewels. Demo store: no real orders are placed.</span>
      </div>
    </footer>
  );
}

export default Footer;
