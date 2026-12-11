import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { readError } from "../api/client";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";

function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const goTo = location.state?.from || "/"; // where the user was trying to go

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already signed in? No need to see this page.
  if (user) return <Navigate to={goTo} replace />;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" }); // clear that field's error as they type
    setFormError("");
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Enter your email";
    if (!form.password) next.password = "Enter your password";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate(goTo, { replace: true });
    } catch (err) {
      const { message, fields } = readError(err);
      setFormError(message);
      setErrors(fields);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Sign in" intro="Welcome back to Aurum Jewels.">
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <AnimatePresence>
          {formError && (
            <motion.div
              className="notice notice-error"
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {formError}
            </motion.div>
          )}
        </AnimatePresence>

        <FormField label="Email" name="email" type="email" value={form.email}
          onChange={onChange} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={errors.password} autoComplete="current-password" />

        <button type="submit" className="btn btn-dark btn-block" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        New to Aurum? <Link to="/register" state={location.state}>Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
