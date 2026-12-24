
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validateRegister = (data = {}) => {
  const { name, email, password } = data;

  if (typeof name !== "string" || !name.trim()) {
    return "Please enter your name.";
  }

  if (name.trim().length > 100) {
    return "Name cannot exceed 100 characters.";
  }

  if (typeof email !== "string" || !email.trim()) {
    return "Please enter your email.";
  }

  if (
    email.trim().length > 255 ||
    !isValidEmail(email.trim())
  ) {
    return "Please enter a valid email address.";
  }

  if (typeof password !== "string" || !password) {
    return "Please enter your password.";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password cannot exceed 72 bytes.";
  }

  return null;
};

const validateLogin = (data = {}) => {
  const { email, password } = data;

  if (typeof email !== "string" || !email.trim()) {
    return "Please enter your email.";
  }

  if (
    email.trim().length > 255 ||
    !isValidEmail(email.trim())
  ) {
    return "Please enter a valid email address.";
  }

  if (typeof password !== "string" || !password) {
    return "Please enter your password.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Invalid email or password.";
  }

  return null;
};

module.exports = {
  validateRegister,
  validateLogin
};
