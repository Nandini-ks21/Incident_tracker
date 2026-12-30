const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

// Express recognises error handlers by their four arguments
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Email is already registered' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong' : err.message });
};

module.exports = { notFound, errorHandler };
