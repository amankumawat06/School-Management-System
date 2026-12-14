import { User } from "../models/userModel.js";
import { Teacher } from "../models/teacherModel.js";
import { Student } from "../models/studentModel.js";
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
