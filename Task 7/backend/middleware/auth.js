exports.authenticate = (req, res, next) => {
  req.user = { id: 'dev-user-id' };
  next();
};