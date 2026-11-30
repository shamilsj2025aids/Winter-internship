const errorHandler = (err, req, res, next) => {
  console.error(err);

  const isValidationError =
    err.name === 'ValidationError' || err.name === 'CastError';
  const statusCode = err.statusCode || (isValidationError ? 400 : 500);

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;