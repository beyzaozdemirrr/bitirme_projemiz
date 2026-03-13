import jwt from "jsonwebtoken";

const vendorAuth = async (req, res, next) => {
    const token = req.cookies.token || req.headers.token;

    if (!token) {
        return res.json({ success: false, message: 'Yetkiniz yok. Tekrar giriş yapın.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const id = decoded.id || decoded._id;

        if (id) {
            req.vendor = { id };
            req.vendorId = id; // Controller'lar bunu kullanıyor
            next();
        } else {
            return res.json({ success: false, message: 'Vendor bulunamadı.' });
        }
    } catch (error) {
        return res.json({ success: false, message: "Oturum hatası: " + error.message });
    }
}
export default vendorAuth;