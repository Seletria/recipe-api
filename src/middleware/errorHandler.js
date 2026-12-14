function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.log(err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;