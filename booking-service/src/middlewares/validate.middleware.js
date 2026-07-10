import ApiError from "../utils/ApiError.js";

const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const allowedProperties = ["body", "query", "params"];

    if (!allowedProperties.includes(property)) {
      return next(new ApiError(500, "Invalid validation target"));
    }

    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return next(new ApiError(400, "Validation failed", errors));
    }

    /**
     * Express 5 makes req.query getter-only.
     * So we cannot do: req.query = value
     *
     * For body and params we can safely assign.
     * For query, we store sanitized values in req.validatedQuery.
     */
    if (property === "query") {
      req.validatedQuery = value;
    } else if (property === "params") {
      req.validatedParams = value;
      req.params = value;
    } else {
      req.body = value;
    }

    return next();
  };
};

export default validate;