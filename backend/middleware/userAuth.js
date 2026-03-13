import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
    const token = req.cookies.token || req.headers.token;

    if (!token) {
        return res.json({ success: false, message: 'Yetkiniz yok. Tekrar giriş yapın.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const id = decoded.id || decoded._id;

        if (id) {
            req.userId = id;   // Genel kullanım için
            req.clientId = id; // 👈 Client controller'ların (getClientData vs.) bunu bekliyor
            req.vendorId = id; // 👈 Vendor controller'ların (sendVerifyOtpVendor vs.) bunu bekliyor
            
            req.user = { id };
            next(); 
        } else {
            return res.json({ success: false, message: 'Kullanıcı bulunamadı.' });
        }
    } catch (error) {
        return res.json({ success: false, message: "Oturum hatası: " + error.message });
    }
}

export default userAuth;