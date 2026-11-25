export function errorMiddleware(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong.';

  if (error.code === 11000) {
    statusCode = 409;
    message = 'This value already exists.';
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
  }

  if (statusCode === 500) {
    console.error(error);
    message = 'Internal server error.';
  }

  res.status(statusCode).json({ success: false, message });
}
