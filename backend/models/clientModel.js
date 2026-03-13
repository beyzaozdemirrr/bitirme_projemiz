import mongoose from 'mongoose'


const clientSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    // E-mail Doğrulama (Register sonrası)
    verifyOtp: { type: String, default: '' },
    verifyOtpExpireAt: { type: Number, default: 0 },
    isAccountVerified: { type: Boolean, default: false },

    // Şifre Sıfırlama
    resetOtp: { type: String, default: '' },
    resetOtpExpireAt: { type: Number, default: 0 },
})


const clientModel = mongoose.models.client || mongoose.model('client', clientSchema);

export default clientModel