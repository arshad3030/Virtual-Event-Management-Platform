const jwt = require("jsonwebtoken");
const { loadConfig } = require("../config/env");
const User = require("../models/user.model");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;
    if (!token) {
      return res
        .status(401)
        .json({ error: "Access denied. No token provided." });
    }

    const config = loadConfig();
    const decoded = jwt.verify(token, config.jwtSecret);

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ error: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token." });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired." });
    }
    next(error);
  }
};

const authorizeOrganizer = (req, res, next) => {
  if (req.user?.role !== "organizer") {
    return res
      .status(403)
      .json({ error: "Access denied. Organizer role required." });
  }
  next();
};

module.exports = { authenticate, authorizeOrganizer };
