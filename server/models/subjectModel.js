import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    subjectCode: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    subjectType: {
      type: String,
      enum: ["compulsory", "optional"],
      default: "compulsory",
    },
    subjectLanguage: {
      type: String,
      enum: ["Hindi", "English", "Not confirm"],
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const Subject = mongoose.model("Subject", subjectSchema);
