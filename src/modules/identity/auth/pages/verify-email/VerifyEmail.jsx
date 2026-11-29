import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

import { verifyUserEmail } from "../../store/auth.thunks.js";

import { resetEmailVerificationState } from "../../store/auth.slice.js";

import {
  selectEmailVerificationStatus,
  selectEmailVerificationError,
  selectEmailVerificationState,
} from "../../store/auth.selectors.js";

import { AUTH_REQUEST_STATUS } from "../../constants/auth.constants.js";
import { AUTH_MESSAGES } from "../../constants/auth.messages.js";

import AuthValidation from "../../validations/auth.validation.js";

import "./verify-email.scss";

const VerifyEmail = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const verificationStarted = useRef(null);

  const status = useSelector(selectEmailVerificationStatus);
  const error = useSelector(selectEmailVerificationError);
  const verificationState = useSelector(selectEmailVerificationState);

  const tokenError = AuthValidation.validateVerifyEmail(token);

  useEffect(() => {
    if (tokenError) {
      return;
    }

    if (verificationStarted.current === token) {
      return;
    }

    verificationStarted.current = token;

    dispatch(resetEmailVerificationState());
    dispatch(verifyUserEmail(token));
  }, [dispatch, token, tokenError]);

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  const handleGoToLogin = () => {
    navigate("/login", { replace: true });
  };

  const handleGoToRegister = () => {
    navigate("/register", { replace: true });
  };

  // ---------------------------------------------------------------------------
  // Derived State
  // ---------------------------------------------------------------------------

  const isLoading =
    !tokenError &&
    (status === AUTH_REQUEST_STATUS.IDLE ||
      status === AUTH_REQUEST_STATUS.LOADING);

  const isSuccess = status === AUTH_REQUEST_STATUS.SUCCEEDED;

  const message =
    verificationState.message ||
    error ||
    tokenError ||
    AUTH_MESSAGES.EMAIL_VERIFICATION_FAILED;

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="verify-email">
        <div className="verify-email__card">
          <div className="verify-email__brand">
            <span className="verify-email__eyebrow">EMAIL VERIFICATION</span>

            <h1 className="verify-email__brand-title">
              Secure your EMBEX360 account.
            </h1>

            <p className="verify-email__brand-description">
              We are securely verifying your email address. Please wait a
              moment.
            </p>
          </div>

          <div className="verify-email__content">
            <div className="verify-email__icon verify-email__icon--loading">
              <span />
            </div>

            <h2 className="verify-email__title">Verifying your email...</h2>

            <p className="verify-email__message">
              Please wait while we verify your email address.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Success
  // ---------------------------------------------------------------------------

  if (isSuccess) {
    return (
      <div className="verify-email">
        <div className="verify-email__card">
          <div className="verify-email__brand">
            <span className="verify-email__eyebrow">EMAIL VERIFICATION</span>

            <h1 className="verify-email__brand-title">
              Your account is secure and ready.
            </h1>

            <p className="verify-email__brand-description">
              Your email address has been successfully verified. You can now
              securely sign in to EMBEX360.
            </p>
          </div>

          <div className="verify-email__content">
            <div className="verify-email__icon verify-email__icon--success">
              ✓
            </div>

            <h2 className="verify-email__title">Email verified successfully</h2>

            <p className="verify-email__message">{message}</p>

            <button
              type="button"
              className="verify-email__button"
              onClick={handleGoToLogin}
            >
              Continue to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Error
  // ---------------------------------------------------------------------------

  return (
    <div className="verify-email">
      <div className="verify-email__card">
        <div className="verify-email__brand">
          <span className="verify-email__eyebrow">EMAIL VERIFICATION</span>

          <h1 className="verify-email__brand-title">
            Let's get your account verified.
          </h1>

          <p className="verify-email__brand-description">
            Verification links are secure and time-limited. If your link has
            expired, you can request a new verification email.
          </p>
        </div>

        <div className="verify-email__content">
          <div className="verify-email__icon verify-email__icon--error">!</div>

          <h2 className="verify-email__title">Verification failed</h2>

          <p className="verify-email__message">{message}</p>

          <div className="verify-email__actions">
            <button
              type="button"
              className="verify-email__button"
              onClick={handleGoToLogin}
            >
              Go to Sign In
            </button>

            <button
              type="button"
              className="verify-email__secondary-button"
              onClick={handleGoToRegister}
            >
              Back to Registration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
