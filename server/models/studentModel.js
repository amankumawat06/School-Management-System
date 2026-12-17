import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    rollNo: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "prefer not to say"],
      required: true,
    },
    guardiansDetails: {
      name: {
        type: String,
        required: true,
      },
      relation: {
        type: String,
        required: true,
      },
      phone: {
        type: String,
        minlength: 10,
        maxlength: 10,
        required: true,
      },
    },
  },
  { timestamps: true },
);

studentSchema.index({ classId: 1 }, { rollNo: 1 });
studentSchema.index({ studentId: 1 }, { unique: true });

export const Student = mongoose.model("Student", studentSchema);
