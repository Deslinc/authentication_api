export const errorHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    statusCode: 500,
    message: 'An unexpected error occurred',
    data: null
  });
};