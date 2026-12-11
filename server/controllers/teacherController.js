import { Teacher } from "../models/teacherModel.js";
import { User } from "../models/userModel.js";
import { Class } from "../models/classModel.js";
import { Subject } from "../models/subjectModel.js";
import mongoose from "mongoose";

export const createTeacher = async (req, res) => {
  try {
    const { teacherId, classes, subjects, qualification, gender, joiningDate } =
      req.body;

    if (
      !teacherId ||
      !classes ||
      !subjects ||
      !qualification ||
      !gender ||
      !joiningDate
    ) {
      return res.status(400).json({
        message: "Required fields can not be empty!",
      });
    }

    if (!mongoose.isValidObjectId(teacherId)) {
      return res.status(400).json({
        message: "please provide valid teacher Id",
      });
    }

    // exists return only the field value for that we are searching
    const isTeacherExists = await User.exists({
      _id: teacherId,
      role: "teacher",
    });

    if (!isTeacherExists) {
      return res.status(400).json({
        message:
          "The entered teacher Id is not of a teacher Id! please double check and try again",
      });
    }

    // Here Array is a JS build in constructore and isArray constructor ka build in method hai
    if (
      !Array.isArray(classes) ||
      classes.length === 0 ||
      !classes.every((id) => mongoose.isObjectIdOrHexString(id))
    ) {
      return res.status(400).json({
        message: "Please provide valid class Ids",
      });
    }

    const isClassExists = await Class.find({
      _id: { $in: classes },
    });

    if (isClassExists.length !== classes.length) {
      return res.status(400).json({
        message:
          "The entered class Id is not a valid class Id! please double check and try again!",
      });
    }

    if (
      !Array.isArray(subjects) ||
      subjects.length === 0 ||
      !subjects.every((id) => mongoose.isObjectIdOrHexString(id))
    ) {
      return res.status(400).json({
        message: "please provide valid subjects Ids ",
      });
    }

    const isSubjectExists = await Subject.find({
      _id: { $in: subjects },
    });

    if (isSubjectExists.length !== subjects.length) {
      return res.status(400).json({
        message:
          "The entered subject Id is not a valid subject Id! please double check and try again!",
      });
    }

    const teacherExists = await Teacher.findOne({ teacherId });
    if (teacherExists) {
      return res.status(409).json({
        message: `Teacher alreday exists`,
      });
    }

    const newTeacher = await Teacher.create({
      teacherId,
      classes,
      subjects,
      qualification,
      gender,
      joiningDate,
    });

    return res.status(201).json({
      message: "Teacher details saved successfully",
      TeacherDetails: newTeacher,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Failed to create teacher!",
      error: err.message,
    });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const { teacherId } = req.params;

    if (!teacherId) {
      return res.status(400).json({
        message: "Teacher Id is required!",
      });
    }

    if (!mongoose.isValidObjectId(teacherId)) {
      return res.status(400).json({
        message: "Invalid Teacher Id!",
      });
    }

    const teacherDetails = await Teacher.findById(teacherId)
      .populate("teacherId", "name email phone")
      .populate("classes", "className section")
      .populate("subjects", "name subjectCode");

    if (!teacherDetails) {
      return res.status(404).json({
        message: "Teacher not found!",
      });
    }

    return res.status(200).json({
      message: "Teacher details retrieved",
      teacherDetails: teacherDetails,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get teacher details",
      error: err.message,
    });
  }
};

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find()
      .populate("teacherId", "name email phone")
      .populate("classes", "className section")
      .populate("subjects", "name subjectCode");

    if (teachers.length === 0 || !teachers) {
      return res.status(404).json({
        message: "No teachers found!",
        teachers: [],
      });
    }

    return res.status(200).json({
      message: "All teachers retrieved",
      total: teachers.length,
      teachers: teachers,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get all teachers",
      error: err.message,
    });
  }
};
