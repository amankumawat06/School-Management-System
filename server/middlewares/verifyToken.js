import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { User } from "../models/userModel.js";

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies?.auth_token;

    if (!token) {
      return res.status(401).json({
        message: "Unauthentication!",
      });
    }

    const decoded = jwt.verify(token, config.jwtSecret);

    const user = await User.findById({ _id: decoded.id });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Account unavailable!",
      });
    }

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired token!",
    });
  }
};
