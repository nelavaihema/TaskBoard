const errorHandler = (error, req, res, next) => {
  let status = error.statusCode || 500;
  let message = error.message || 'Server error';
  if (error.name === 'ValidationError') {
    status = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(', ');
  }
  if (error.code === 11000) {
    status = 409;
    message = 'Email is already registered';
  }
  if (error.name === 'CastError') {
    status = 400;
    message = 'Invalid task ID';
  }
  res.status(status).json({ success: false, message });
};
module.exports = errorHandler;
