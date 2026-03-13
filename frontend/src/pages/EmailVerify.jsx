import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchClientData } from '../redux/slices/clientSlice';
import { toast } from 'react-toastify';
import { verifyEmailClient, sendVerifyOtp } from '../redux/slices/authSlice';

const EmailVerify = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Burada user bilgisini doğru yerden (userSlice veya authSlice) aldığından emin ol
  
  const { client: user } = useSelector((state) => state.auth); 
// Auth slice'ından gelen loading (OTP kontrolü için)
const { loading: authLoading, isAuthenticated } = useSelector((state) => state.auth);

// User slice'ından gelen loading (Verileri tazelemek için)
const { loading: userLoading } = useSelector((state) => state.user);

// İkisinden biri True ise sayfa "yükleniyor" demektir
const isProcessing = authLoading || userLoading;
  const inputRefs = useRef([]);

  // KOD GÖNDERME FONKSİYONU (Kullanıcı butona basınca tetiklenir)
  const handleSendOtp = async () => {
    const res = await dispatch(sendVerifyOtp());
    if (res.payload?.success) {
      toast.success("Doğrulama kodu mail adresinize gönderildi!");
    } else {
      toast.error(res.payload || "Kod gönderilemedi. Lütfen tekrar deneyin.");
    }
  };

  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').slice(0, 6);
    const pasteArray = paste.split('');
    pasteArray.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    const otp = inputRefs.current.map((el) => el.value).join('');

    if (otp.length < 6) {
      return toast.error('Lütfen 6 haneli kodu eksiksiz girin.');
    }

    const res = await dispatch(verifyEmailClient({ otp }));
    
    if (res.payload?.success) {
      toast.success("Hesabınız başarıyla onaylandı!");
      
      // Veriyi tazelemek için import ettiğin fonksiyonu dispatch et
      await dispatch(fetchClientData()); 
      
      navigate('/'); 
    } else {
      toast.error(res.payload || "Doğrulama başarısız.");
    }
  };
  useEffect(() => {
    if (isAuthenticated && user?.isAccountVerified) {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400">
      

      <form onSubmit={onSubmitHandler} className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm">
        <h1 className="text-white text-2xl font-semibold text-center mb-4">Email Verify OTP</h1>
        
        
        <p className="text-center mb-6 text-gray-400 text-xs">
          Kodu almak için aşağıdaki butona tıklayın.
        </p>

        {/* KOD İSTEME BUTONU */}
        <button 
          type="button"
          onClick={handleSendOtp}
          className="w-full mb-6 py-2 text-indigo-400 border border-indigo-400 rounded-full hover:bg-indigo-400 hover:text-white transition-all text-xs"
        >
          Kod Gönder / Tekrar Gönder
        </button>

        <div className="flex justify-between mb-8" onPaste={handlePaste}>
          {Array(6).fill(0).map((_, index) => (
            <input
              type="text"
              maxLength="1"
              key={index}
              className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md outline-none focus:border-indigo-500 border border-transparent transition-all"
              ref={(el) => (inputRefs.current[index] = el)}
              onInput={(e) => handleInput(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full font-medium transition-opacity disabled:opacity-50"
        >
          {isProcessing ? "Onaylanıyor..." : "Hesabı Onayla"}
        </button>
      </form>
    </div>
  );
};

export default EmailVerify;