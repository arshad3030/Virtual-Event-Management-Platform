const jwt = require("jsonwebtoken");
const { loadConfig } = require("../config/env");
const STATUS_CODES = require("../config/statusCodes");
const User = require("../models/user.model");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;
    if (!token) {
      return res
        .status(STATUS_CODES.UNAUTHORIZED)
        .json({ error: "Access denied. No token provided." });
    }

    const config = loadConfig();
    const decoded = jwt.verify(token, config.jwtSecret);

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({ error: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({ error: "Invalid token." });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({ error: "Token expired." });
    }
    next(error);
  }
};

const authorizeOrganizer = (req, res, next) => {
  if (req.user?.role !== "organizer") {
    return res
      .status(STATUS_CODES.FORBIDDEN)
      .json({ error: "Access denied. Organizer role required." });
  }
  next();
};

module.exports = { authenticate, authorizeOrganizer };
