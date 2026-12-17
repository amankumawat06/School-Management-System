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

export const updateTeacherById = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { classes, subjects, qualification, gender, joiningDate } =
      req.body || {};

    if (!teacherId) {
      return res.status(400).json({
        message: "Teacher Id is required!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(teacherId)) {
      return res.status(400).json({
        message: "Invalid teacher Id!",
      });
    }

    const existingTeacher = await Teacher.findById(teacherId);

    if (!existingTeacher) {
      return res.status(404).json({
        message: "Teacher not found!",
      });
    }

    let updatedData = {};

    const isClassExists = await Class.find({
      _id: { $in: classes ?? [] },
    });

    if (!isClassExists || isClassExists.length !== classes?.length) {
      return res.status(400).json({
        message:
          "The entered class Id is not a valid class Id! please double check and try again!",
      });
    }

    if (classes !== undefined) {
      // updatedData.classes = [...existingTeacher.classes, ...classes]; // this technique is correct but it allows duplicate values
      // better way -
      // $addToSet - existing array mein new values add karta hai aur duplicate values ko skip karta hai
      // $each - new array ki har value ko individually $addToSet ke through process karwata hai
      updatedData.$addToSet = {
        ...updatedData.$addToSet,
        classes: { $each: classes },
      };
    }

    const isSubjectExists = await Class.find({
      _id: { $in: subjects ?? [] },
    });

    if (!isSubjectExists || isSubjectExists.length !== subjects?.length) {
      return res.status(400).json({
        message:
          "The entered subject Id is not a valid subject Id! please double check and try again!",
      });
    }

    if (subjects !== undefined) {
      updatedData.$addToSet = {
        ...updatedData.$addToSet,
        subjects: { $each: subjects },
      };
    }
    if (qualification !== undefined) updatedData.qualification = qualification;
    if (gender !== undefined) updatedData.gender = gender;
    if (joiningDate !== undefined) updatedData.joiningDate = joiningDate;

    if (Object.keys(updatedData).length === 0) {
      return res.status(200).json({
        message: "No data provided for update!",
      });
    }

    // duplicacy check
    // const teacherExists = await Teacher.findOne({
    //   _id: { $ne: teacherId },
    //   classes: classes ?? existingTeacher.classes,
    //   subjects: subjects ?? existingTeacher.subjects,
    // });

    // if (teacherExists) {
    //   return res.status(409).json({
    //     message: `Teacher alreday exists for Class ${updatedData.classes}and subjects ${updatedData.subjects}!`,
    //   });
    // }

    const updatedTeacher = await Teacher.findByIdAndUpdate(
      teacherId,
      updatedData,
      { new: true, runValidators: true },
    );

    return res.status(200).json({
      message: "Teacher updated successfully!",
      updatedTeacher,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to update Teacher!",
      error: err.message,
    });
  }
};

export const deleteTeacherById = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { confirmation } = req.query;

    if (!teacherId) {
      return res.status(400).json({
        message: "Teacher Id is required!",
      });
    }
    if (!mongoose.isObjectIdOrHexString(teacherId)) {
      return res.status(400).json({
        message: "Invalid teacher Id!",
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

    const deletedTeacher = await Teacher.findByIdAndDelete(teacherId);

    if (!deletedTeacher) {
      return res.status(404).json({
        message: "Teacher not found!",
      });
    }

    return res.status(200).json({
      message: "Teacher deleted successfully!",
      deletedTeacher,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete Teacher!",
      error: err.message,
    });
  }
};

export const deleteAllTeachers = async (req, res) => {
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

    const deletedTeachers = await Teacher.deleteMany({});

    return res.status(200).json({
      message: "All teachers deleted successfully!",
      deletedCount: deletedTeachers.deletedCount,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete all teachers!",
      error: err.message,
    });
  }
};

export const getMyDetails = async (req, res) => {
  try {
    const teacherId = req.user?.id;

    const teacher = await Teacher.findOne({ teacherId: teacherId })
      .populate("teacherId")
      .populate("classes")
      .populate("subjects");
    // .populate("classId", "className section academicYear classTeacher")
    // .populate("studentId", "name phone email role isActive");

    if (!teacher) {
      return res.status(401).json({
        message: "Teacher does not exist!",
      });
    }

    return res.status(200).json({
      message: "Teacher details reterived!",
      teacher,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get details!",
      error: err.message,
    });
  }
};
