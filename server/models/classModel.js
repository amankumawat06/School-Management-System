import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      unique: true,
    },
    section: {
      type: String,
      trim: true,
      uppercase: true,
      reuqired: true,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    classTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      default: null,
    },
  },
  { timestamps: true },
);

classSchema.index(
  { className: 1, section: 1, academicYear: 1 },
  { unique: true },
);

export const Class = mongoose.model("Class", classSchema);
