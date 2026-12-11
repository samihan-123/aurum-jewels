import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { readError } from "../api/client";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const goTo = location.state?.from || "/";

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={goTo} replace />;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setFormError("");
  };

  // Check in the browser first for quick feedback.
  // The backend checks again: never trust only the frontend.
  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Enter your name";
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email address";
    if (form.password.length < 8) next.password = "Use at least 8 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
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
    <AuthLayout title="Create your account" intro="It takes less than a minute.">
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

        <FormField label="Full name" name="name" value={form.name}
          onChange={onChange} error={errors.name} autoComplete="name" />
        <FormField label="Email" name="email" type="email" value={form.email}
          onChange={onChange} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={errors.password} autoComplete="new-password"
          hint="At least 8 characters" />

        <button type="submit" className="btn btn-dark btn-block" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
