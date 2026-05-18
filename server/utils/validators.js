/**
 * Validation Helpers
 * Common validation functions used across controllers.
 */
export const isValidEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

export const isStrongPassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Create a custom error with status code
 */
export const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
