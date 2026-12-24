export const AUTH_MESSAGES = Object.freeze({
  REGISTRATION_SUCCESS:
    "Registration received. Please check your email for verification instructions.",

  REGISTRATION_FAILED: "Unable to complete registration. Please try again.",

  EMAIL_VERIFICATION_SUCCESS:
    "Your email address has been verified successfully.",

  EMAIL_VERIFICATION_FAILED:
    "Email verification failed. The link may be invalid or expired.",

  REQUIRED_FIELD: "This field is required.",

  PASSWORD_MISMATCH: "Password and confirm password do not match.",

  INVALID_EMAIL: "Please provide a valid email address.",

  INVALID_MOBILE: "Please provide a valid mobile number.",

  PASSWORD_TOO_SHORT: "Password must contain at least 12 characters.",

  PASSWORD_TOO_LONG: "Password must not exceed 128 characters.",

  PASSWORD_TOO_MANY_BYTES: "Password must not exceed 72 bytes.",
});
