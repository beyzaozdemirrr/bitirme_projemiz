import jwt from 'jsonwebtoken';

const clientAuth = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.token;

        if (!token) {
            return res.json({ success: false, message: "Müşteri yetkisi bulunamadı." });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const id = decoded.id || decoded._id;

        req.client = { id };
        req.clientId = id; 
        next();
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
export default clientAuth;