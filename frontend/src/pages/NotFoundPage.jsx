import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import JewelArt from "../components/JewelArt";

function NotFoundPage() {
  return (
    <PageTransition>
      <div className="wrap section empty">
        <div className="empty-art">
          <JewelArt category="RINGS" metal="GOLD" name="Lost ring" />
        </div>
        <h1 className="section-title">This page has gone missing</h1>
        <p>The link may be old, or the piece may have sold out.</p>
        <Link to="/" className="btn btn-dark">Back to the shop</Link>
      </div>
    </PageTransition>
  );
}

export default NotFoundPage;
