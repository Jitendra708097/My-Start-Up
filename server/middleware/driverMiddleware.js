
const driverMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'driver') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Driver role required.' });
    }
};

module.exports = driverMiddleware;