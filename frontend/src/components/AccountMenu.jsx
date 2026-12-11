import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { ChevronDownIcon, UserIcon } from "./Icons";

// Header account button: "Sign in" for guests, a dropdown menu when signed in
function AccountMenu() {
  const { user, checking, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Close the menu when clicking outside it or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (checking) {
    return <span className="icon-btn" aria-hidden="true"><UserIcon /><span>…</span></span>;
  }

  if (!user) {
    return (
      <Link to="/login" className="icon-btn">
        <UserIcon />
        <span>Sign in</span>
      </Link>
    );
  }

  const firstName = user.name.split(" ")[0];

  return (
    <div className="account-menu" ref={menuRef}>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="avatar">{firstName[0].toUpperCase()}</span>
        <span className="menu-label">
          {firstName} <ChevronDownIcon className="chev" />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
          >
            <div className="menu-head">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              {isAdmin && <span className="role-pill">Admin</span>}
            </div>
            {isAdmin && (
              <Link to="/admin" role="menuitem" className="menu-admin" onClick={() => setOpen(false)}>Store dashboard</Link>
            )}
            <Link to="/account" role="menuitem" onClick={() => setOpen(false)}>My account</Link>
            <Link to="/orders" role="menuitem" onClick={() => setOpen(false)}>My orders</Link>
            <Link to="/?wishlist=1" role="menuitem" onClick={() => setOpen(false)}>Wishlist</Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                logout();
                setOpen(false);
                navigate("/");
              }}
            >
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AccountMenu;
