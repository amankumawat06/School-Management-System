export const isAdmin = (req, res, next) => {
  const admin = req.user?.role;

  if (admin !== "admin") {
    return res.status(403).json({
      message: "Admin Only!,You don't have access of this resource!",
    });
  }
  next();
};

export const isTeacher = (req, res, next) => {
  let teacher = req.user?.role;

  if (teacher !== "teacher") {
    return res.status(403).json({
      message: "Teacher Only!,You don't have access of this resource!",
    });
  }
  next();
};

export const isStudent = (req, res, next) => {
  let student = req.user?.role;

  if (student !== "student") {
    return res.status(403).json({
      message: "Student Only!,You don't have access of this resource!",
    });
  }
  next();
};
