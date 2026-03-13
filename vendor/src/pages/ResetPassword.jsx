import React, { useState, useRef } from 'react'
import { assets } from '../assets/assets' // assets içindeki mail ve lock ikonlarını kullandım
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { sendResetOtp, resetPassword, verifyResetOtp } from '../redux/slices/authSlice'

const ResetPassword = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { loading } = useSelector(state => state.auth)

  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isEmailSent, setIsEmailSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpSubmited, setOtpSubmited] = useState(false)

  const inputRefs = useRef([])

  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus()
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').slice(0, 6)
    const pasteArray = paste.split('')
    pasteArray.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char
      }
    })
  }

  const onSubmitEmail = async (e) => {
  e.preventDefault();
  console.log("1. Adım: Fonksiyon tetiklendi, email:", email);
  
  try {
    const res = await dispatch(sendResetOtp(email));
    console.log("2. Adım: Redux'tan dönen cevap:", res);
    
    if (res.payload?.success) {
      setIsEmailSent(true);
    }
  } catch (err) {
    console.error("Hata yakalandı:", err);
  }
};

  const onSubmitOtp = async (e) => {
    e.preventDefault();
    const otpCode = inputRefs.current.map(input => input.value).join('');
    if (otpCode.length < 6) return toast.error("Lütfen 6 haneli kodu girin");

    const res = await dispatch(verifyResetOtp({ email, otp: otpCode }));
    if (res.payload?.success) {
      setOtp(otpCode);
      setOtpSubmited(true);
    } else {
      toast.error(res.payload?.message || "Kod hatalı!");
    }
  }

  const onSubmitNewPassword = async (e) => {
    e.preventDefault()
    const res = await dispatch(resetPassword({ email, otp, newPassword }))
    if (res.payload?.success) {
      toast.success(res.payload.message)
      navigate('/login')
    } else {
      toast.error(res.payload?.message || "Şifre güncellenemedi")
      setOtpSubmited(false)
      setOtp('')
      inputRefs.current.forEach(el => el && (el.value = ''))
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400">
      {/* Sol Üst Logo */}
      <img
        onClick={() => navigate('/')}
        src={assets.logo}
        alt="Logo"
        className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
      />

      {/* 1. ADIM: Email Gönderme */}
      {!isEmailSent && (
        <form onSubmit={onSubmitEmail} className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset password</h1>
          <p className="text-center mb-6 text-indigo-300">Enter your registered email address.</p>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img src={assets.mail_icon} alt="" className="w-3 h-3" />
            <input
              type="email"
              placeholder="Email id"
              className="bg-transparent outline-none text-white w-full"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full mt-3 transition-opacity hover:opacity-90">
            {loading ? "Sending..." : "Submit"}
          </button>
        </form>
      )}

      {/* 2. ADIM: OTP Girişi */}
      {!otpSubmited && isEmailSent && (
        <form onSubmit={onSubmitOtp} className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset password OTP</h1>
          <p className="text-center mb-6 text-indigo-300">Enter the 6-digit code sent to your email id.</p>
          <div className="flex justify-between mb-8" onPaste={handlePaste}>
            {Array(6).fill(0).map((_, index) => (
              <input
                type="text"
                maxLength="1"
                key={index}
                required
                className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md outline-none focus:ring-2 focus:ring-indigo-400"
                ref={(el) => (inputRefs.current[index] = el)}
                onInput={(e) => handleInput(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ))}
          </div>
          <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full transition-opacity hover:opacity-90">
            Confirm OTP
          </button>
        </form>
      )}

      {/* 3. ADIM: Yeni Şifre Belirleme */}
      {otpSubmited && isEmailSent && (
        <form onSubmit={onSubmitNewPassword} className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">New password</h1>
          <p className="text-center mb-6 text-indigo-300">Enter the new password below</p>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img src={assets.lock_icon} alt="" className="w-3 h-3" />
            <input
              type="password"
              placeholder="Password"
              className="bg-transparent outline-none text-white w-full"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full mt-3 transition-opacity hover:opacity-90">
             {loading ? "Resetting..." : "Submit"}
          </button>
        </form>
      )}
    </div>
  )
}

export default ResetPassword;