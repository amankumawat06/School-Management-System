import { Class } from "../models/classModel.js";
import mongoose from "mongoose";

export const createClass = async (req, res) => {
  try {
    const { className, section, academicYear, classTeacher } = req.body;

    if (!className || !section || !academicYear) {
      return res.status(400).json({
        message: "required fields can not be empty!",
      });
    }

    const exisitingClass = await Class.findOne({
      $and: [{ className }, { section }, { academicYear }],
    });

    if (exisitingClass) {
      return res.status(409).json({
        message: `Class ${className} with Section ${section} and Academic Year ${academicYear} already exists!`,
      });
    }

    const newclass = new Class({
      className,
      section,
      academicYear,
      classTeacher,
    });
    await newclass.save();

    return res.status(201).json({
      message: `Class ${className}-${section} has been created`,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to create class",
      error: err.message,
    });
  }
};

export const getClassById = async (req, res) => {
  try {
    const { classId } = req.params;

    if (!classId) {
      return res.status(400).json({
        message: "Class Id is required!",
      });
    }

    if (!mongoose.isValidObjectId(classId)) {
      return res.status(400).json({
        message: "Invalid Class Id!",
      });
    }

    const classInfo = await Class.findById(classId);

    if (!classInfo) {
      return res.status(404).json({
        message: "Class not found!",
        classDetails: {},
      });
    }

    return res.status(200).json({
      message: "Class details retrieved",
      classDetails: classInfo,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get class!",
      error: err.message,
    });
  }
};

export const getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find();

    if (!classes || classes.length === 0) {
      return res.status(404).json({
        message: "No classes found!",
        classes: [],
      });
    }

    return res.status(200).json({
      message: "Classes details retrieved",
      total: classes.length,
      classes: classes,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get classes!",
      error: err.message,
    });
  }
};
