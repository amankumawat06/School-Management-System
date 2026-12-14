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
      class: newclass,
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

    // nested/ multi-level pouplate
    const classInfo = await Class.findById(classId).populate({
      path: "classTeacher",
      select: "teacherId gender",
      populate: {
        path: "teacherId",
        select: "name phone email",
      },
    });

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

export const updateClassById = async (req, res) => {
  try {
    const { classId } = req.params;
    const { className, section, academicYear, classTeacher } = req.body || {};

    if (!classId) {
      return res.status(400).json({
        message: "class not found!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(classId)) {
      return res.status(400).json({
        message: "Invalid class Id",
      });
    }

    const existingClass = await Class.findById(classId);

    if (!existingClass) {
      return res.status(404).json({
        message: "Class not found!",
      });
    }

    const updatedData = {};

    if (className !== undefined) updatedData.className = className;
    if (section !== undefined) updatedData.section = section;
    if (academicYear !== undefined) updatedData.academicYear = academicYear;
    if (classTeacher !== undefined) updatedData.classTeacher = classTeacher;

    if (Object.keys(updatedData).length === 0) {
      return res.status(200).json({
        message: "No fields provided to update",
      });
    }

    const classExists = await Class.findOne({
      _id: { $ne: classId },
      className: className ?? existingClass.className,
      section: section ?? existingClass.section,
      academicYear: academicYear ?? existingClass.academicYear,
      // classTeacher: classTeacher ?? updatedData.classTeacher,
    });

    if (classExists) {
      return res.status(409).json({
        message:
          "Duplicacy Error! A class with these fileds is already exists!",
      });
    }

    const updatedClass = await Class.findByIdAndUpdate(classId, updatedData, {
      runValidators: true,
      new: true,
    });

    return res.status(200).json({
      message: "Class updated successfully",
      updatedClass: updatedClass,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to update class details!",
      error: err.message,
    });
  }
};

export const deleteclassById = async (req, res) => {
  try {
    const { classId } = req.params;
    const { confirmation } = req.query;

    if (!classId) {
      return res.status(400).json({
        message: "class not found!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(classId)) {
      return res.status(400).json({
        message: "Invalid class Id",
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

    const DeletedClass = await Class.findByIdAndDelete(classId);

    if (!DeletedClass) {
      return res.status(404).json({
        message: "Class not found to delete!",
      });
    }

    return res.status(200).json({
      messsage: "Class deleted successfully!",
      DeletedClass,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete class!",
      error: err.message,
    });
  }
};

export const deleteAllClasses = async (req, res) => {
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
    const classes = await Class.deleteMany({});

    if (classes.deletedCount === 0) {
      return res.status(404).json({
        message: "No classes found to delete!",
        classes: [],
      });
    }

    return res.status(200).json({
      message: "All classes deleted successfully",
      DeletedCount: classes.deletedCount,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete classes!",
      error: err.message,
    });
  }
};
