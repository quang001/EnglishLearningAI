export function validate(schema) {
  return (req, res, next) => {
    const target = {
      body: req.body,
      query: req.query,
      params: req.params
    };

    const result = schema.safeParse(target);
    if (!result.success) {
      const error = new Error('Validation failed');
      error.statusCode = 400;
      error.errors = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }));
      next(error);
      return;
    }

    req.body = result.data.body ?? req.body;
    req.query = result.data.query ?? req.query;
    req.params = result.data.params ?? req.params;
    next();
  };
}
