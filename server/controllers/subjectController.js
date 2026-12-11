import { Subject } from "../models/subjectModel.js";
import mongoose from "mongoose";

export const createSubject = async (req, res) => {
  try {
    const { name, subjectCode, description, subjectType, subjectLanguage } =
      req.body;

    if (
      !name ||
      !subjectCode ||
      !description ||
      !subjectType ||
      !subjectLanguage
    ) {
      return res.status(400).json({
        message: "Required fields can not be empty!",
      });
    }

    const subjectExists = await Subject.findOne({ subjectCode });

    if (subjectExists) {
      return res.status(409).json({
        message: `Subject ${name} with Code ${subjectCode} is already exists!`,
      });
    }

    const newSubject = await Subject.create({
      name,
      subjectCode,
      description,
      subjectType,
      subjectLanguage,
    });

    return res.status(201).json({
      message: "Subject created successfully!",
      subject: newSubject,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to create subject!",
      error: err.message,
    });
  }
};

export const getSubjectById = async (req, res) => {
  try {
    const { subjectId } = req.params;

    if (!subjectId) {
      return res.status(400).json({
        message: "Subject Id is required!",
      });
    }

    if (!mongoose.isValidObjectId(subjectId)) {
      return res.status(400).json({
        message: "Invalid Subject Id!",
      });
    }

    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found!",
      });
    }

    return res.status(200).json({
      message: "Subject retrieved successfully!",
      subject: subject,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get subject!",
      error: err.message,
    });
  }
};

export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find();

    if (!subjects || subjects.length === 0) {
      return res.status(404).json({
        message: "No subjects found!",
        subjects: [],
      });
    }

    return res.status(200).json({
      message: "All subjects retrieved!",
      total: subjects.length,
      subjects: subjects,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to get all subjects!",
      error: err.message,
    });
  }
};
