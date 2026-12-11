import mongoose from "mongoose";
import { Student } from "../models/studentModel.js";

export const createStudent = async (req, res) => {
  try {
    const { studentId, classId, rollNo, gender, guardiansDetails } = req.body;
    const { name, relation, phone } = guardiansDetails;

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

    const existingStudent = await Student.findOne({
      $or: [{ studentId }, { rollNo }],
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
    console.log(err);
    return res.status(500).json({
      message: "Failed to create user!",
      error: err.messsage,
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
        studetDetails: {},
      });
    }

    return res.status(200).json({
      message: "Student deatils reterived",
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
