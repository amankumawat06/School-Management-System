import { User } from "../models/userModel.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

export const createUser = async (req, res) => {
  try {
    const { name, phone, email, password, role } = req.body;

    if (!name || !phone || !email || !password || !role) {
      return res.status(400).message({
        message: "Required fields can not be empty!",
      });
    }

    if (phone.length !== 10) {
      return res.status(400).json({
        message: "Phone number must be 10 digits",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userExists = await User.findOne({ $or: [{ phone }, { email }] });

    if (userExists) {
      return res.status(409).json({
        message: "User alreday exists with this number or email!",
      });
    }

    const newUser = new User({
      name,
      phone,
      email,
      password: hashedPassword,
      role,
    });
    await newUser.save();

    return res.status(201).json({
      message: "New user created",
      user: newUser,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to create user!",
      error: err.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        message: "User Id is required!",
      });
    }

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid User Id!",
      });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    return res.status(200).json({
      message: "User details retrieved",
      user: user,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get user!",
      error: err.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    if (!users || users.length === 0) {
      return res.status(404).json({
        message: "No users found!",
        users: [],
      });
    }

    return res.status(200).json({
      message: "Users details retrieved",
      total: users.length,
      users: users,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get users!",
      error: err.message,
    });
  }
};
