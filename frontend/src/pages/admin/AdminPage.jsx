import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import PageTransition from "../../components/PageTransition";
import AdminOverview from "./AdminOverview";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import AdminRates from "./AdminRates";

const TABS = [
  { id: "overview", label: "Overview", Component: AdminOverview },
  { id: "orders", label: "Orders", Component: AdminOrders },
  { id: "products", label: "Products", Component: AdminProducts },
  { id: "rates", label: "Metal rates", Component: AdminRates },
];

/**
 * The store owner's dashboard. Admin-only: wrapped in <ProtectedRoute adminOnly> in App.jsx,
 * and the backend checks the ADMIN role again on every /api/admin call.
 * The open tab is kept in the URL (/admin?tab=orders) so refresh and back work.
 */
function AdminPage() {
  const [params, setParams] = useSearchParams();
  const activeId = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview";
  const Active = TABS.find((t) => t.id === activeId).Component;

  const openTab = (id) => setParams(id === "overview" ? {} : { tab: id });

  return (
    <PageTransition>
      <div className="wrap section admin">
        <div className="admin-head">
          <h1 className="section-title">Store dashboard</h1>
        </div>

        <nav className="admin-tabs" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === activeId ? "admin-tab active" : "admin-tab"}
              onClick={() => openTab(t.id)}
              aria-current={t.id === activeId ? "page" : undefined}
            >
              {t.label}
              {t.id === activeId && <motion.span layoutId="admin-tab-line" className="admin-tab-line" />}
            </button>
          ))}
        </nav>

        <Active openTab={openTab} />
      </div>
    </PageTransition>
  );
}

export default AdminPage;
