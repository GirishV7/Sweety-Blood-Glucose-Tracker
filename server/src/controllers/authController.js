
const {
  registerUser,
  loginUser,
  getUserById
} = require("../services/authService");

const {
  validateRegister,
  validateLogin
} = require("../validators/authValidator");

const register = async (req, res) => {
  try {
    const validationError = validateRegister(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const user = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user
    });
  } catch (error) {
    // Handles concurrent registration attempts
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered."
      });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    console.error("Registration failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to register. Please try again."
    });
  }
};

const login = async (req, res) => {
  try {
    const validationError = validateLogin(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const data = await loginUser(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      ...data
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    console.error("Login failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again."
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get user failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user."
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};
