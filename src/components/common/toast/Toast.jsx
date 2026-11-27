import { useEffect } from "react";

import "./toast.scss";

const ICONS = {
  success: "✓",
  error: "×",
  warning: "!",
  info: "i",
};

const DEFAULT_TITLES = {
  success: "Success",
  error: "Something went wrong",
  warning: "Warning",
  info: "Information",
};

const toDisplayText = (value) => {
  if (value === null || value === undefined || value === false) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(toDisplayText).filter(Boolean).join(", ");
  }

  if (typeof value === "object") {
    if (typeof value.message === "string") {
      return value.message;
    }

    if (typeof value.error === "string") {
      return value.error;
    }

    try {
      return JSON.stringify(value);
    } catch {
      return "An unexpected error occurred.";
    }
  }

  return String(value);
};

function Toast({
  type = "info",
  title,
  message,
  duration = 4000,
  onClose,
  action,
  showClose = true,
}) {
  const toastType = ICONS[type] ? type : "info";

  const displayTitle = toDisplayText(title) || DEFAULT_TITLES[toastType];

  const displayMessage = toDisplayText(message);

  useEffect(() => {
    if (!onClose || duration <= 0) {
      return;
    }

    const timer = window.setTimeout(onClose, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [duration, onClose]);

  return (
    <div
      className={`toast toast--${toastType}`}
      role={toastType === "error" ? "alert" : "status"}
    >
      <div className="toast__icon" aria-hidden="true">
        {ICONS[toastType]}
      </div>

      <div className="toast__content">
        <div className="toast__title">{displayTitle}</div>

        {displayMessage && (
          <div className="toast__message">{displayMessage}</div>
        )}
      </div>

      {(action || showClose) && (
        <div className="toast__actions">
          {action && (
            <button
              type="button"
              className="toast__action"
              onClick={action.onClick}
            >
              {action.label}
            </button>
          )}

          {showClose && (
            <button
              type="button"
              className="toast__close"
              onClick={onClose}
              aria-label="Close notification"
            >
              ×
            </button>
          )}
        </div>
      )}

      {duration > 0 && (
        <span
          className="toast__progress"
          style={{
            animationDuration: `${duration}ms`,
          }}
        />
      )}
    </div>
  );
}

export default Toast;
