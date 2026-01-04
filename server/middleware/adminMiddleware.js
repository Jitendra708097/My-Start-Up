
const adminMiddleware = (req, res, next) => {
    console.log('Admin middleware invoked');
    try {
        const user = req.user;
        if (!user) {
            throw new Error('User information is missing in request');
        }
        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied: Admins only' });
        }
        console.log('Admin access granted');
        next();
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
};

module.exports = adminMiddleware;