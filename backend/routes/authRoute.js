import express from 'express';
import { 
    registerVendor, loginVendor, logoutVendor, 
    sendVerifyOtpVendor, verifyEmailVendor, 
    sendResetOtpVendor, verifyResetOtpVendor, resetPasswordVendor, // verifyResetOtpVendor eklendi
    registerClient, loginClient, logoutClient,
    sendVerifyOtpClient, verifyEmailClient,
    sendResetOtpClient, verifyResetOtpClient, resetPasswordClient // verifyResetOtpClient eklendi
} from '../controllers/authController.js';

import userAuth from '../middleware/userAuth.js'; 

const authRouter = express.Router();

// --- VENDOR (SATICI) ROTLARI ---
authRouter.post('/vendor/register', registerVendor);
authRouter.post('/vendor/login', loginVendor);
authRouter.post('/vendor/logout', logoutVendor);

// Hesap Doğrulama (Giriş zorunlu)
authRouter.post('/vendor/send-verify-otp', userAuth, sendVerifyOtpVendor);
authRouter.post('/vendor/verify-account', userAuth, verifyEmailVendor);

// Şifre Sıfırlama (Giriş zorunlu değil)
authRouter.post('/vendor/send-reset-otp', sendResetOtpVendor);
authRouter.post('/vendor/verify-reset-otp', verifyResetOtpVendor); // router hatası authRouter olarak düzeltildi
authRouter.post('/vendor/reset-password', resetPasswordVendor);


// --- CLIENT (MÜŞTERİ) ROTLARI ---
authRouter.post('/client/register', registerClient);
authRouter.post('/client/login', loginClient);
authRouter.post('/client/logout', logoutClient);

// Hesap Doğrulama (Giriş zorunlu)
authRouter.post('/client/send-verify-otp', userAuth, sendVerifyOtpClient);
authRouter.post('/client/verify-account', userAuth, verifyEmailClient);

// Şifre Sıfırlama (Giriş zorunlu değil)
authRouter.post('/client/send-reset-otp', sendResetOtpClient);
authRouter.post('/client/verify-reset-otp', verifyResetOtpClient);
authRouter.post('/client/reset-password', resetPasswordClient);

export default authRouter;