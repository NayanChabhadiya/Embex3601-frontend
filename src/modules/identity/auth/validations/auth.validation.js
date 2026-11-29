import { AUTH_FORM_LIMITS } from "../constants/auth.constants.js";
import { AUTH_MESSAGES } from "../constants/auth.messages.js";

// -----------------------------------------------------------------------------
// Normalization
// -----------------------------------------------------------------------------

const normalizeEmail = (value) => value.trim().toLowerCase();

const normalizeMobile = (value) => value.replace(/[\s()-]/g, "");

// -----------------------------------------------------------------------------
// Common Validators
// -----------------------------------------------------------------------------

const validateName = (value, minLength, maxLength) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return AUTH_MESSAGES.REQUIRED_FIELD;
  }

  if (trimmedValue.length < minLength || trimmedValue.length > maxLength) {
    return `Must contain ${minLength} to ${maxLength} characters.`;
  }

  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'-]*$/u.test(trimmedValue)) {
    return "Please provide a valid name.";
  }

  return "";
};

const validateEmail = (email) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return AUTH_MESSAGES.REQUIRED_FIELD;
  }

  if (
    normalizedEmail.length > AUTH_FORM_LIMITS.EMAIL_MAX_LENGTH ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return AUTH_MESSAGES.INVALID_EMAIL;
  }

  return "";
};

const validateMobile = (mobile) => {
  if (!mobile.trim()) {
    return "";
  }

  const normalizedMobile = normalizeMobile(mobile);

  if (!/^\+?[1-9]\d{7,14}$/.test(normalizedMobile)) {
    return AUTH_MESSAGES.INVALID_MOBILE;
  }

  return "";
};

const validatePassword = (password) => {
  if (!password) {
    return AUTH_MESSAGES.REQUIRED_FIELD;
  }

  if (password.length < AUTH_FORM_LIMITS.PASSWORD_MIN_LENGTH) {
    return AUTH_MESSAGES.PASSWORD_TOO_SHORT;
  }

  if (password.length > AUTH_FORM_LIMITS.PASSWORD_MAX_LENGTH) {
    return AUTH_MESSAGES.PASSWORD_TOO_LONG;
  }

  if (
    new TextEncoder().encode(password).length >
    AUTH_FORM_LIMITS.PASSWORD_MAX_BYTES
  ) {
    return AUTH_MESSAGES.PASSWORD_TOO_MANY_BYTES;
  }

  return "";
};

// -----------------------------------------------------------------------------
// Registration Validation
// -----------------------------------------------------------------------------

const validateRegister = (formData) => {
  const errors = {};

  const firstNameError = validateName(
    formData.firstName,
    AUTH_FORM_LIMITS.FIRST_NAME_MIN_LENGTH,
    AUTH_FORM_LIMITS.FIRST_NAME_MAX_LENGTH,
  );

  const lastNameError = validateName(
    formData.lastName,
    AUTH_FORM_LIMITS.LAST_NAME_MIN_LENGTH,
    AUTH_FORM_LIMITS.LAST_NAME_MAX_LENGTH,
  );

  const emailError = validateEmail(formData.email);
  const mobileError = validateMobile(formData.mobile);
  const passwordError = validatePassword(formData.password);

  if (firstNameError) errors.firstName = firstNameError;
  if (lastNameError) errors.lastName = lastNameError;
  if (emailError) errors.email = emailError;
  if (mobileError) errors.mobile = mobileError;
  if (passwordError) errors.password = passwordError;

  if (!formData.confirmPassword) {
    errors.confirmPassword = AUTH_MESSAGES.REQUIRED_FIELD;
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = AUTH_MESSAGES.PASSWORD_MISMATCH;
  }

  return errors;
};

// -----------------------------------------------------------------------------
// Login Validation
// -----------------------------------------------------------------------------

const validateLogin = (formData) => {
  const errors = {};

  const emailError = validateEmail(formData.email);

  if (emailError) {
    errors.email = emailError;
  }

  if (typeof formData.password !== "string" || formData.password.length === 0) {
    errors.password = AUTH_MESSAGES.REQUIRED_FIELD;
  } else if (formData.password.length > AUTH_FORM_LIMITS.PASSWORD_MAX_LENGTH) {
    errors.password = AUTH_MESSAGES.PASSWORD_TOO_LONG;
  }

  if (
    formData.rememberMe !== undefined &&
    typeof formData.rememberMe !== "boolean"
  ) {
    errors.rememberMe = "Remember me must be true or false.";
  }

  return errors;
};

// -----------------------------------------------------------------------------
// Email Verification Validation
// -----------------------------------------------------------------------------

const validateVerifyEmail = (token) => {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
    return AUTH_MESSAGES.EMAIL_VERIFICATION_FAILED;
  }

  return "";
};

// -----------------------------------------------------------------------------
// Validation Collection
// -----------------------------------------------------------------------------

const AuthValidation = Object.freeze({
  validateRegister,
  validateLogin,
  validateVerifyEmail,
});

export default AuthValidation;
