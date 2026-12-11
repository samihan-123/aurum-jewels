import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./Icons";

/**
 * One labelled input with its error message underneath.
 * For password fields it adds a Show/Hide button.
 */
function FormField({ label, name, type = "text", value, onChange, error, hint, autoComplete, options, optionLabel, inputMode, maxLength }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputId = `field-${name}`;
  const messageId = `${inputId}-message`;

  return (
    <div className={error ? "form-field has-error" : "form-field"}>
      <label htmlFor={inputId}>{label}</label>
      <div className="input-wrap">
        {options ? (
          // Dropdown version, e.g. the State field at checkout
          <select
            id={inputId}
            name={name}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={error || hint ? messageId : undefined}
          >
            <option value="">Choose…</option>
            {options.map((o) => (
              <option key={o} value={o}>{optionLabel ? optionLabel(o) : o}</option>
            ))}
          </select>
        ) : (
          <input
            id={inputId}
            name={name}
            type={isPassword && visible ? "text" : type}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            inputMode={inputMode}
            maxLength={maxLength}
            aria-invalid={Boolean(error)}
            aria-describedby={error || hint ? messageId : undefined}
          />
        )}
        {isPassword && (
          <button
            type="button"
            className="reveal"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {error ? (
        <p id={messageId} className="field-error">{error}</p>
      ) : (
        hint && <p id={messageId} className="field-hint">{hint}</p>
      )}
    </div>
  );
}

export default FormField;
