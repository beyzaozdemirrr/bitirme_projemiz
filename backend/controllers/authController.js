import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import clientModel from '../models/clientModel.js'
import vendorModel from '../models/vendorModel.js'
import transporter from '../config/nodemailer.js'; // Taşıyıcıyı al
import {
    EMAIL_VERIFY_TEMPLATE,
    PASSWORD_RESET_TEMPLATE
} from '../config/emailTemplate.js';
export const registerVendor = async (req, res) => {

    const {
        name,
        email,
        password
    } = req.body

    if (!name || !email || !password) {
        return res.json({
            success: false,
            message: 'Email and password are required'
        })
    }

    try {

        const existingVendor = await vendorModel.findOne({
            email
        })
        if (existingVendor) {
            return res.json({
                success: false,
                message: 'User already exists'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const vendor = await vendorModel.create({
            name,
            email,
            password: hashedPassword
        })

        const token = jwt.sign({
                id: vendor._id,
            },
            process.env.JWT_SECRET, {
                expiresIn: '7d'
            }
        )


        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({
            success: true,
        })

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }

}
export const sendVerifyOtpVendor = async (req, res) => {
    try {
        const user = await vendorModel.findById(req.vendorId);

        if (!user) return res.json({
            success: false,
            message: "Kullanıcı bulunamadı"
        });

        if (user.isAccountVerified) return res.json({
            success: false,
            message: "Hesap zaten onaylı"
        });

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;
        await user.save();

        await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL,
            to: user.email,
            subject: 'Hesap Doğrulama Kodu',
            html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
        });

        res.json({
            success: true,
            message: 'Doğrulama kodu mailinize gönderildi'
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};

export const verifyEmailVendor = async (req, res) => {
    // 1. Kullanıcının gönderdiği kodu alıyoruz
    const {
        otp
    } = req.body;

    // OTP gelmiş mi kontrol edelim
    if (!otp) return res.json({
        success: false,
        message: "Doğrulama kodu gereklidir."
    });

    try {
       
        const user = await vendorModel.findById(req.vendorId);

        if (!user) {
            return res.json({
                success: false,
                message: "Kullanıcı bulunamadı"
            });
        }

        // 3. Kod doğru mu ve süresi geçmiş mi kontrolü
        if (user.verifyOtp !== otp || user.verifyOtpExpireAt < Date.now()) {
            return res.json({
                success: false,
                message: 'Geçersiz veya süresi dolmuş kod'
            });
        }

        // 4. Onay işlemleri
        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.json({
            success: true,
            message: 'Hesap başarıyla doğrulandı'
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};

export const sendResetOtpVendor = async (req, res) => {
    const {
        email
    } = req.body;

    if (!email) {
        return res.json({
            success: false,
            message: 'Email adresi gereklidir'
        });
    }

    try {
        
        const vendor = await vendorModel.findOne({
            email
        });

        if (!vendor) {
            return res.json({
                success: false,
                message: 'Bu email ile kayıtlı bir satıcı bulunamadı'
            });
        }

        // 6 haneli OTP üretimi
        const otp = String(Math.floor(100000 + Math.random() * 900000));

        vendor.resetOtp = otp;
        vendor.resetOtpExpireAt = Date.now() + 15 * 60 * 1000; 

        await vendor.save();

        // Mail gönderimi
        await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL, 
            to: vendor.email,
            subject: 'Şifre Sıfırlama Kodu',
            
            html: PASSWORD_RESET_TEMPLATE.replace(/{{otp}}/g, otp).replace(/{{email}}/g, vendor.email)
        });

        return res.json({
            success: true,
            message: 'Şifre sıfırlama kodu mail adresinize gönderildi'
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};
// --- VENDOR ŞİFRE SIFIRLAMA OTP DOĞRULAMA (ARA ADIM) ---
export const verifyResetOtpVendor = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const vendor = await vendorModel.findOne({ email });
        
        if (!vendor || vendor.resetOtp === "" || vendor.resetOtp !== otp || vendor.resetOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'Kod hatalı veya süresi dolmuş' });
        }

        return res.json({ success: true });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
export const resetPasswordVendor = async (req, res) => {
    const {
        email,
        otp,
        newPassword
    } = req.body;

    // 1. Temel input kontrolü
    if (!email || !otp || !newPassword) {
        return res.json({
            success: false,
            message: 'E-posta, OTP ve yeni şifre gereklidir.'
        });
    }

    try {
        // 2. Kullanıcıyı e-posta ile bul
        const vendor = await vendorModel.findOne({
            email
        });

        if (!vendor) {
            return res.json({
                success: false,
                message: 'Kullanıcı bulunamadı.'
            });
        }

        // 3. OTP kontrolü (Veritabanındaki kodla eşleşiyor mu ve süresi geçmiş mi?)
        if (vendor.resetOtp === "" || vendor.resetOtp !== otp) {
            return res.json({
                success: false,
                message: 'Geçersiz doğrulama kodu.'
            });
        }

        if (vendor.resetOtpExpireAt < Date.now()) {
            return res.json({
                success: false,
                message: 'Doğrulama kodunun süresi dolmuş.'
            });
        }

        // 4. Yeni şifreyi hashle ve kaydet
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        vendor.password = hashedPassword;

        // 5. Kullanılmış OTP bilgilerini temizle (Güvenlik için önemli!)
        vendor.resetOtp = '';
        vendor.resetOtpExpireAt = 0;

        await vendor.save();

        return res.json({
            success: true,
            message: 'Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.'
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};
export const loginVendor = async (req, res) => {
    const { email, password } = req.body;

    // 1️⃣ Eksik bilgi kontrolü
    if (!email || !password) {
        return res.json({
            success: false,
            message: 'Email ve şifre gereklidir'
        });
    }

    try {
        // 2️⃣ Vendor var mı kontrolü
        const vendor = await vendorModel.findOne({ email });

        if (!vendor) {
            return res.json({
                success: false,
                message: "Geçersiz e-posta adresi"
            });
        }

        // 3️⃣ Şifre doğrulaması
        const isMatch = await bcrypt.compare(password, vendor.password);
        if (!isMatch) {
            return res.json({
                success: false,
                message: 'Hatalı şifre'
            });
        }

        // 4️⃣ JWT Token üretimi
        const token = jwt.sign(
            { id: vendor._id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '7d' }
        );

        // 5️⃣ Cookie ayarları
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        // 6️⃣ Başarılı Yanıt (Frontend için user objesini ekledik)
        return res.json({
            success: true,
            user: {
                _id: vendor._id,
                name: vendor.name,
                email: vendor.email,
                isAccountVerified: vendor.isAccountVerified
            }
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};

export const logoutVendor = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
    })

    return res.json({
        success: true,
        message: 'Logged out successfully'
    })
}

export const registerClient = async (req, res) => {
    const { name, email, password } = req.body;

    // 1️⃣ Temel validation (Hata durumu: success false olmalı!)
    if (!name || !email || !password) {
        return res.json({
            success: false,
            message: 'Tüm alanların doldurulması zorunludur.'
        });
    }

    try {
        // 2️⃣ Kullanıcı zaten var mı kontrolü
        const existingClient = await clientModel.findOne({ email });

        if (existingClient) {
            return res.json({
                success: false,
                message: 'Bu e-posta adresiyle zaten bir hesap mevcut.'
            });
        }

        // 3️⃣ Şifre hashleme
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4️⃣ Yeni kullanıcıyı veritabanına kaydet
        const client = await clientModel.create({
            name,
            email,
            password: hashedPassword,
        });

        // 5️⃣ JWT (Token) oluşturma
        const token = jwt.sign(
            { id: client._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 6️⃣ Token'ı Cookie olarak gönder
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        // 7️⃣ Başarılı yanıt ve Frontend'in beklediği kullanıcı objesi
        return res.json({
            success: true,
            user: {
                _id: client._id,
                name: client.name,
                email: client.email,
                isAccountVerified: client.isAccountVerified // Yeni kayıt olduğu için 'false' dönecek ✅
            }
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};

// --- CLIENT OTP GÖNDERME ---
export const sendVerifyOtpClient = async (req, res) => {
    try {
        // req.userId middleware'den geliyor
        const user = await clientModel.findById(req.clientId);

        if (!user) return res.json({ success: false, message: "Kullanıcı bulunamadı" });
        if (user.isAccountVerified) return res.json({ success: false, message: "Hesap zaten onaylı" });

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;
        await user.save();

        await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL,
            to: user.email,
            subject: 'Hesap Doğrulama Kodu',
            html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
        });

        return res.json({ success: true, message: 'Doğrulama kodu mailinize gönderildi' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// --- CLIENT OTP DOĞRULAMA ---
export const verifyEmailClient = async (req, res) => {
    const { otp } = req.body;
    try {
        const user = await clientModel.findById(req.clientId);

        if (!user) return res.json({ success: false, message: "Kullanıcı bulunamadı" });
        
        if (user.verifyOtp === "" || user.verifyOtp !== otp || user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'Geçersiz veya süresi dolmuş kod' });
        }

        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;
        await user.save();

        return res.json({ success: true, message: 'Hesap başarıyla doğrulandı' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// --- CLIENT ŞİFRE SIFIRLAMA OTP GÖNDERME ---
export const sendResetOtpClient = async (req, res) => {
    const { email } = req.body;

    if (!email) return res.json({ success: false, message: 'Email adresi gereklidir' });

    try {
        const client = await clientModel.findOne({ email });
        if (!client) return res.json({ success: false, message: 'Kullanıcı bulunamadı' });

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        client.resetOtp = otp;
        client.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;
        await client.save();

        await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL,
            to: client.email,
            subject: 'Şifre Sıfırlama Kodu',
            html: PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", client.email)
        });
        return res.json({ success: true, message: 'Şifre sıfırlama kodu gönderildi' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// --- CLIENT ŞİFRE SIFIRLAMA ---
export const resetPasswordClient = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    try {
        const client = await clientModel.findOne({ email });
        
        if (!client || client.resetOtp === "" || client.resetOtp !== otp || client.resetOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'Kod hatalı veya süresi dolmuş' });
        }

        client.password = await bcrypt.hash(newPassword, 10);
        client.resetOtp = '';
        client.resetOtpExpireAt = 0;
        await client.save();

        return res.json({ success: true, message: 'Şifre başarıyla güncellendi' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
export const verifyResetOtpClient = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const client = await clientModel.findOne({ email });
        
        if (!client || client.resetOtp === "" || client.resetOtp !== otp || client.resetOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'Kod hatalı veya süresi dolmuş' });
        }

        return res.json({ success: true });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
export const loginClient = async (req, res) => {
    const { email, password } = req.body;

    // HATA: Buraya success: true ve user objesi koymuşsun, SİLİNMELİ!
    if (!email || !password) {
        return res.json({
            success: false,
            message: 'Email and password are required'
        });
    }

    try {
        const client = await clientModel.findOne({ email });

        if (!client) {
            return res.json({ success: false, message: 'Invalid email' });
        }

        const isMatch = await bcrypt.compare(password, client.password);

        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid password' });
        }

        // Token işlemleri... (Burada JWT üretiliyor)
        const token = jwt.sign({ id: client._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000});

        // DOĞRU YER: Başarılı giriş burada dönmeli
        return res.json({
            success: true,
            user: {
                _id: client._id,
                name: client.name,
                email: client.email,
                isAccountVerified: client.isAccountVerified // Frontend artık buna bakıyor ✅
            }
        });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
export const logoutClient = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
    })

    return res.json({
        success: true,
        message: 'Logged out successfully'
    })
}