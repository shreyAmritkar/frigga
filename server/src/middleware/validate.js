
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.error.issues
        .map((issue) => [issue.path.join("."), issue.message].filter(Boolean).join(": "))
        .join(". "),
      errors: result.error.issues
    });
  }

  req.body = result.data;
  next();
};

module.exports = validate;
