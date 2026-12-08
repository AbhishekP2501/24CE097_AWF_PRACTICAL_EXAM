function notFound(req, res) {
  return res.status(404).json({ success: false, message: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      messages
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists' });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid value' });
  }

  const statusCode = error.statusCode || 500;
  const message = statusCode < 500 ? error.message : 'Internal server error';
  return res.status(statusCode).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
