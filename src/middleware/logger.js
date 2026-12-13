const logger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const colour = res.statusCode < 400 ? '\x1b[32m' : '\x1b[31m';
    console.log(
      `${colour}[ERROR] ${res.statusCode}\x1b[0m`,
      req.method.padEnd(7),
      req.originalUrl.padEnd(25),
      `${duration}ms`
    );
  });

  next();
};

module.exports = logger;