import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import PageTransition from "../components/PageTransition";

// Signed-in only (wrapped in ProtectedRoute in App.jsx)
function AccountPage() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useWishlist();
  const navigate = useNavigate();

  const onSignOut = () => {
    logout();
    navigate("/");
  };

  return (
    <PageTransition>
      <div className="wrap section account">
        <h1 className="section-title">Hello, {user.name.split(" ")[0]}</h1>
        <p className="muted">Signed in as {user.email}</p>

        <div className="account-grid">
          <div className="account-card">
            <h2>Your details</h2>
            <dl>
              <div><dt>Name</dt><dd>{user.name}</dd></div>
              <div><dt>Email</dt><dd>{user.email}</dd></div>
              <div><dt>Account type</dt><dd>{isAdmin ? "Store admin" : "Customer"}</dd></div>
            </dl>
          </div>

          <div className="account-card">
            <h2>Wishlist</h2>
            <p className="muted">{count === 0 ? "No saved pieces yet." : `${count} saved ${count === 1 ? "piece" : "pieces"}.`}</p>
            <Link to="/?wishlist=1" className="btn btn-outline">See wishlist</Link>
          </div>

          <div className="account-card">
            <h2>Orders</h2>
            <p className="muted">Track what you've bought and where it is.</p>
            <Link to="/orders" className="btn btn-outline">See my orders</Link>
          </div>
        </div>

        <div className="order-actions">
          {isAdmin && <Link to="/admin" className="btn btn-dark">Open store dashboard</Link>}
          <button type="button" className="btn btn-outline" onClick={onSignOut}>Sign out</button>
        </div>
      </div>
    </PageTransition>
  );
}

export default AccountPage;
