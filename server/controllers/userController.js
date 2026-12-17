import { User } from "../models/userModel.js";
import { Teacher } from "../models/teacherModel.js";
import { Student } from "../models/studentModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import config from "../config/config.js";

export const createUser = async (req, res) => {
  try {
    const { name, phone, email, password, role } = req.body;

    if (!name || !phone || !email || !password || !role) {
      return res.status(400).json({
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

    const userExists = await User.findOne({ $or: [{ phone }, { email }] });

    if (userExists) {
      return res.status(409).json({
        message: "User alreday exists with this number or email!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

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
      user: {
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to create user!",
      error: err.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password is required!",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid!, Please double check you Email or password!",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid!, Please double check you Email or password!",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive! you can't login!",
      });
    }

    const authToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      config.jwtSecret,
      {
        expiresIn: "7d",
      },
    );

    res.cookie("auth_token", authToken, {
      httpOnly: true,
      secure: config.nodeEnv === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login Successful",
      userDetails: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Failed to login!",
      error: err.message,
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.clearCookie("auth_token", {
      httpOnly: true,
      secure: config.nodeEnv === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to logout!",
      error: err.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id;

    const user = await User.findById({ _id: userId });

    return res.status(200).json({
      message: "Details reterived",
      user,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get user details!",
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

export const deleteUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const { confirmation } = req.query;

    if (!userId) {
      return res.status(400).json({
        message: "User Id is required to delete user!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(userId)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }

    if (!confirmation) {
      return res.status(400).json({
        message: "confirmation is required!",
      });
    }

    if (confirmation !== "true") {
      return res.status(400).json({
        message: "Invalid confirmation code!",
      });
    }

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    const teacher = await Teacher.findOne({ teacherId: userId });

    if (teacher) {
      const reletedTeacher = await Teacher.deleteOne(teacher);
    }

    const student = await Student.findOne({ studentId: userId });

    if (student) {
      const reletedStudent = await Student.deleteOne(student);
    }

    return res.status(200).json({
      message: "User deleted successfully",
      deletedUser: user,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to update user!",
      error: err.message,
    });
  }
};

export const deleteAllUsers = async (req, res) => {
  try {
    const { confirmation } = req.query;

    if (!confirmation) {
      return res.status(400).json({
        message: "confirmation is required!",
      });
    }

    if (confirmation !== "true") {
      return res.status(400).json({
        message: "Invalid confirmation code!",
      });
    }

    const deletedUsers = await User.deleteMany({});

    if (deletedUsers.deletedCount === 0) {
      return res.status(200).json({
        message: "Users not found",
        users: [],
      });
    }

    const teacher = await Teacher.find({});

    if (teacher) {
      await Teacher.deleteMany({});
    }

    const student = await Student.find({});

    if (student) {
      await Student.deleteMany({});
    }

    return res.status(200).json({
      message: "All users deleted!",
      deletedCount: deletedUsers.deletedCount,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete users!",
      error: err.message,
    });
  }
};
