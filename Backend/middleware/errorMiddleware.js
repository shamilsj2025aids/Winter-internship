const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isValidationError = err.name === 'ValidationError';
  const isCastError = err.name === 'CastError';
  const isDuplicateKeyError = err.code === 11000;
  const isMalformedJson = err instanceof SyntaxError && err.status === 400;
  const statusCode = isDuplicateKeyError
    ? 409
    : isValidationError || isCastError || isMalformedJson
      ? 400
      : err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    message: statusCode >= 500
      ? 'Internal Server Error'
      : isValidationError
        ? err.message
        : isDuplicateKeyError
          ? 'A record with that value already exists'
          : err.message || 'Bad Request',
  });
};

module.exports = errorHandler;