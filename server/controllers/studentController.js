import mongoose from "mongoose";
import { Student } from "../models/studentModel.js";
import { User } from "../models/userModel.js";
import { Class } from "../models/classModel.js";

export const createStudent = async (req, res) => {
  try {
    const { studentId, classId, rollNo, gender, guardiansDetails } = req.body;
    // const { name, relation, phone } = guardiansDetails;

    if (!studentId || !classId || !rollNo || !gender || !guardiansDetails) {
      return res.status(400).json({
        message: "required fields can not be empty!",
      });
    }

    if (isNaN(rollNo)) {
      return res.status(400).json({
        message: "Roll number must be a number!",
      });
    }

    const studentIdExists = await User.findOne(
      { _id: studentId },
      { role: "student" },
    );

    if (!studentIdExists) {
      return res.status(404).json({
        message: "Student Id does not exists in the user model!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(studentId)) {
      return res.status(400).json({
        message: "Invalid student Id",
      });
    }

    const classExists = await Class.findById(classId);

    if (!classExists) {
      return res.status(404).json({
        message: "Class Id does not exists in the class model!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(classId)) {
      return res.status(400).json({
        message: "Invalid class Id",
      });
    }

    const existingStudent = await Student.findOne({
      $or: [{ studentId }, { classId, rollNo }],
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "This student information is already saved!",
      });
    }

    const newStudent = new Student({
      studentId,
      classId,
      rollNo,
      gender,
      guardiansDetails,
    });
    await newStudent.save();

    return res.status(201).json({
      message: "student details saved successfully!",
      student: newStudent,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to create user!",
      error: err.message,
    });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({
        message: "Student Id is required!",
      });
    }

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        message: "Invaid student Id",
      });
    }

    const student = await Student.findById(studentId)
      .populate("studentId", "name phone email isActive")
      .populate("classId", "className section academicYear classTeacher");

    if (!student) {
      return res.status(404).json({
        message: "student not found!",
        studentDetails: {},
      });
    }

    return res.status(200).json({
      message: "Student details retrieved",
      studentDetails: student,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get student!",
    });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("studentId", "name phone email isActive")
      .populate("classId", "className section academicYear classTeacher");

    if (!students || students.length === 0) {
      return res.status(404).json({
        message: "No students found!",
        students: [],
      });
    }

    return res.status(200).json({
      message: "Students details retrieved",
      total: students.length,
      students: students,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get students!",
      error: err.message,
    });
  }
};

export const updateStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { classId, rollNo, gender, guardiansDetails } = req.body || {};

    if (!studentId) {
      return res.status(400).json({
        message: "Student Id is required!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(studentId)) {
      return res.status(400).json({
        message: "Invalid student Id!",
      });
    }

    const existingStudent = await Student.findById(studentId);

    if (!existingStudent) {
      return res.status(404).json({
        message: "Student not found!",
      });
    }

    let updatedData = {};

    if (classId !== undefined) updatedData.classId = classId;
    if (rollNo !== undefined) updatedData.rollNo = rollNo;
    if (gender !== undefined) updatedData.gender = gender;
    if (guardiansDetails !== undefined)
      updatedData.guardiansDetails = guardiansDetails;

    if (Object.keys(updatedData).length === 0) {
      return res.status(200).json({
        message: "No data provided for update!",
      });
    }

    // duplicacy check
    const studentExists = await Student.findOne({
      _id: { $ne: studentId },
      classId: classId ?? existingStudent.classId,
      rollNo: rollNo ?? existingStudent.rollNo,
    });

    if (studentExists) {
      return res.status(409).json({
        message: "Student with this class and roll number already exists!",
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      studentId,
      { $set: updatedData },
      { new: true, runValidators: true },
    );

    return res.status(200).json({
      message: "Student updated successfully!",
      student: updatedStudent,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to update student!",
      error: err.message,
    });
  }
};

export const deleteStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { confirmation } = req.query;

    if (!studentId) {
      return res.status(400).json({
        message: "Student Id is required!",
      });
    }
    if (!mongoose.isObjectIdOrHexString(studentId)) {
      return res.status(400).json({
        message: "Invalid student Id!",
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

    const deletedStudent = await Student.findByIdAndDelete(studentId);

    if (!deletedStudent) {
      return res.status(404).json({
        message: "Student not found!",
      });
    }

    return res.status(200).json({
      message: "Student deleted successfully!",
      deletedStudent,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete student!",
      error: err.message,
    });
  }
};

export const deleteAllStudents = async (req, res) => {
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

    const deletedStudents = await Student.deleteMany({});

    return res.status(200).json({
      message: "All students deleted successfully!",
      deletedCount: deletedStudents.deletedCount,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete all students!",
      error: err.message,
    });
  }
};

export const getMyDetails = async (req, res) => {
  try {
    const studId = req.user?.id;

    const student = await Student.findOne({ studentId: studId })
      .populate("classId", "className section academicYear classTeacher")
      .populate("studentId", "name phone email role isActive");

    if (!student) {
      return res.status(401).json({
        message: "Student does not exist!",
      });
    }

    return res.status(200).json({
      message: "Student details reterived!",
      student,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get details!",
      error: err.message,
    });
  }
};
