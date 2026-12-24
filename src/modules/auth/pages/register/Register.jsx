import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Input from "../../../../../components/common/form/input/Input";
import Button from "../../../../../components/common/button/Button";
import { useToast } from "../../../../../components/common/toast/ToastProvider.jsx";

import { registerUser } from "../../store/auth.thunks.js";
import {
  selectRegistrationLoading,
  selectRegistrationErrorDetails,
} from "../../store/auth.selectors.js";

import { resetRegistrationState } from "../../store/auth.slice.js";

import AuthValidation from "../../validations/auth.validation.js";
import { AUTH_MESSAGES } from "../../constants/auth.messages.js";

import "./register.scss";

const INITIAL_FORM_DATA = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
};

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isLoading = useSelector(selectRegistrationLoading);
  const serverErrors = useSelector(selectRegistrationErrorDetails);

  const { showToast } = useToast();

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      form: "",
    }));

    setSuccessMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setSuccessMessage("");

    const validationErrors = AuthValidation.validateRegister(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      ...(formData.mobile.trim() ? { mobile: formData.mobile.trim() } : {}),
    };

    try {
      const result = await dispatch(registerUser(payload)).unwrap();

      setFormData(INITIAL_FORM_DATA);
      setErrors({});

      dispatch(resetRegistrationState());

      setSuccessMessage(result?.message || AUTH_MESSAGES.REGISTRATION_SUCCESS);

      showToast({
        type: "success",
        title: "Registration Successful",
        message: result?.message || AUTH_MESSAGES.REGISTRATION_SUCCESS,
      });
    } catch (error) {
      const fieldErrors = {};

      if (Array.isArray(error?.details)) {
        error.details.forEach((item) => {
          if (item.field) {
            fieldErrors[item.field] = item.message;
          }
        });
      }

      setErrors({
        ...fieldErrors,
        form: error?.message || AUTH_MESSAGES.REGISTRATION_FAILED,
      });

      showToast({
        type: "error",
        title: "Registration Failed",
        message: error?.message || AUTH_MESSAGES.REGISTRATION_FAILED,
      });
    }
  };

  const handleSignIn = () => {
    navigate("/login");
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <section className="register-card__intro">
          <div className="register-card__brand">
            <div className="register-card__brand-mark">E</div>

            <span className="register-card__brand-name">
              EMBEX<span>360</span>
            </span>
          </div>

          <div className="register-card__intro-content">
            <span className="register-card__eyebrow">
              BUSINESS MANAGEMENT PLATFORM
            </span>

            <h1>
              Build your business
              <span> with confidence.</span>
            </h1>

            <p>
              Create your EMBEX360 account and manage your business operations
              from one powerful platform.
            </p>

            <div className="register-card__highlights">
              <div className="register-card__highlight">
                <div className="register-card__highlight-icon">✓</div>

                <div>
                  <strong>One powerful workspace</strong>
                  <span>Manage your business operations in one place.</span>
                </div>
              </div>

              <div className="register-card__highlight">
                <div className="register-card__highlight-icon">✓</div>

                <div>
                  <strong>Multi-company ready</strong>
                  <span>Manage multiple companies under your account.</span>
                </div>
              </div>

              <div className="register-card__highlight">
                <div className="register-card__highlight-icon">✓</div>

                <div>
                  <strong>Secure by design</strong>
                  <span>Your account and business data stay protected.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="register-card__intro-footer">
            <span>© EMBEX360</span>
            <span>Enterprise Business Management</span>
          </div>
        </section>

        <section className="register-card__form-wrapper">
          <div className="register-form">
            <div className="register-form__header">
              <span className="register-form__welcome">GET STARTED</span>

              <h2>Create your account</h2>

              <p>
                Enter your details to create your EMBEX360 customer account.
              </p>
            </div>

            {errors.form && (
              <div className="register-form__terms">
                <span>{errors.form}</span>
              </div>
            )}

            {successMessage && (
              <div className="register-form__terms">
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="register-form__section">
                <div className="register-form__section-title">
                  Personal Information
                </div>

                <div className="register-form__row">
                  <div className="register-form__field">
                    <Input
                      label="First Name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      error={errors.firstName}
                      required
                      disabled={isLoading}
                      autoComplete="given-name"
                    />
                  </div>

                  <div className="register-form__field">
                    <Input
                      label="Last Name"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      error={errors.lastName}
                      required
                      disabled={isLoading}
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className="register-form__row">
                  <div className="register-form__field">
                    <Input
                      label="Email Address"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      error={errors.email}
                      required
                      disabled={isLoading}
                      autoComplete="email"
                    />
                  </div>

                  <div className="register-form__field">
                    <Input
                      label="Mobile Number"
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      placeholder="Enter mobile number"
                      error={errors.mobile}
                      disabled={isLoading}
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              <div className="register-form__section">
                <div className="register-form__section-title">
                  Account Security
                </div>

                <div className="register-form__row">
                  <div className="register-form__field">
                    <Input
                      label="Password"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      error={errors.password}
                      required
                      disabled={isLoading}
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="register-form__field">
                    <Input
                      label="Confirm Password"
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      error={errors.confirmPassword}
                      required
                      disabled={isLoading}
                      autoComplete="new-password"
                    />
                  </div>
                </div>
              </div>

              <div className="register-form__terms">
                <span>
                  By creating an account, you agree to the EMBEX360 terms and
                  conditions and acknowledge our privacy policy.
                </span>
              </div>

              <Button
                type="submit"
                className="register-form__submit"
                disabled={isLoading}
                loading={isLoading}
                loadingText="Creating Account..."
              >
                Create Account
              </Button>
            </form>

            <div className="register-form__login">
              <span>Already have an account?</span>

              <button
                type="button"
                className="register-form__login-link"
                onClick={handleSignIn}
                disabled={isLoading}
              >
                Sign In
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Register;
