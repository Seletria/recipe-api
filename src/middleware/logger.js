const logger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const isError = res.statusCode >= 400;
    const colour = isError ? '\x1b[31m' : '\x1b[32m';
    const label = isError ? 'ERROR' : 'OK';

    console.log(
      `${colour}[${label}] ${res.statusCode}\x1b[0m`,
      req.method.padEnd(7),
      req.originalUrl.padEnd(25),
      `${duration}ms`
    );
  });

  next();
};

module.exports = logger;