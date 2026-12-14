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

export const updateSubjectById = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const {
      name,
      subjectCode,
      description,
      subjectType,
      subjectLanguage,
      isActive,
    } = req.body || {};

    if (!subjectId) {
      return res.status(400).json({
        message: "Subject Id is required!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(subjectId)) {
      return res.status(400).json({
        message: "Invalid Subject Id",
      });
    }

    const existingSubject = await Subject.findById(subjectId);

    if (!existingSubject) {
      return res.status(404).json({
        message: "Subject not found!",
      });
    }

    let updatedData = {};

    if (name !== undefined) updatedData.name = name;
    if (subjectCode !== undefined) updatedData.subjectCode = subjectCode;
    if (description !== undefined) updatedData.description = description;
    if (subjectType !== undefined) updatedData.subjectType = subjectType;
    if (subjectLanguage !== undefined)
      updatedData.subjectLanguage = subjectLanguage;
    if (isActive !== undefined) updatedData.isActive = isActive;

    if (Object.keys(updatedData).length === 0) {
      return res.status(200).json({
        message: "No fields provided to update!",
      });
    }

    // Duplicacy Check
    const subjectExists = await Subject.findOne({
      _id: { $ne: subjectId },
      $and: [
        { name: name ?? existingSubject.name },
        { subjectCode: subjectCode ?? existingSubject.subjectCode },
      ],
    });

    if (subjectExists) {
      return res.status(409).json({
        message: "Duplicacy Error! A subject alreday exists with these fields!",
      });
    }

    const updatedSubject = await Subject.findByIdAndUpdate(
      subjectId,
      updatedData,
      {
        runValidators: true,
        new: true,
      },
    );

    return res.status(200).json({
      message: "Subject details updated successfully",
      updatedSubject,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to updated subject!",
      error: err.message,
    });
  }
};

export const deleteSubjectById = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { confirmation } = req.query;

    if (!subjectId) {
      return res.status(400).json({
        message: "Subject Id is required!",
      });
    }

    if (!mongoose.isObjectIdOrHexString(subjectId)) {
      return res.status(400).json({
        message: "Invalid Subject Id",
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

    const subject = await Subject.findByIdAndDelete(subjectId);

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found to delete!",
      });
    }

    return res.status(200).json({
      message: "Subject deleted successfully!",
      deletedSubject: subject,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete subject!",
      error: err.message,
    });
  }
};

export const deleteAllSubjects = async (req, res) => {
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

    const subjects = await Subject.deleteMany({});

    if (subjects.deletedCount === 0) {
      return res.status(200).json({
        message: "No subjects found to delete!",
        subejcts: [],
      });
    }

    return res.status(200).json({
      message: "All subjects deleted successfully",
      deletedCount: subjects.deletedCount,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete all subjects!",
      error: err.message,
    });
  }
};
