import JewelArt from "./JewelArt";
import PageTransition from "./PageTransition";

// Shared two-column layout for the Sign in and Create account pages
function AuthLayout({ title, intro, children }) {
  return (
    <PageTransition>
      <div className="wrap">
        <div className="auth-page">
        <aside className="auth-aside" aria-hidden="true">
          <div className="auth-art">
            <JewelArt category="NECKLACES" metal="GOLD" name="Temple necklace" />
          </div>
          <p className="auth-quote">Save pieces, track orders and check out faster.</p>
        </aside>

        <section className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{intro}</p>
          {children}
        </section>
        </div>
      </div>
    </PageTransition>
  );
}

export default AuthLayout;
