
const shopkeeperMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'shopkeeper') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Shopkeeper role required.' });
    }
};

module.exports = shopkeeperMiddleware;