import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginVendor, registerVendor } from "../redux/slices/authSlice";

const Login = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, isAuthenticated, error } = useSelector((state) => state.auth);

    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        if (isAuthenticated) {
            navigate("/add");
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        const action = isRegister
            ? registerVendor({ name, email, password })
            : loginVendor({ email, password });

        const result = await dispatch(action).unwrap();

        // 🔥 KRİTİK EKLEME: Giriş başarılıysa localStorage'ı güncelle
        if (result) {
            localStorage.setItem('isVendorLogged', 'true');
            // Eğer token da dönüyorsa (ki dönüyordur):
            // localStorage.setItem('token', result.token); 
        }

        navigate("/add");
    } catch (err) {
        console.error("Giriş hatası:", err);
    }
};

    return (
        // Ekranın tamamını kaplayan ve içeriği tam ortalayan ana taşıyıcı
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

            {/* VENDOR LOGIN/REGISTER KARTI */}
            <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-2xl p-10 border border-gray-100">

                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-black text-gray-900 mb-2">
                        {isRegister ? "Satıcı Kayıt" : "Satıcı Paneli"}
                    </h2>
                    <p className="text-gray-500 text-sm">
                        {isRegister ? "Mağazanızı oluşturun ve satışa başlayın" : "Mağazanızı yönetmek için giriş yapın"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 text-red-600 px-4 py-2 rounded text-sm font-medium animate-shake">
                            {error}
                        </div>
                    )}

                    {isRegister && (
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-600 ml-1">AD SOYAD VEYA MAĞAZA ADI</label>
                            <input
                                type="text"
                                placeholder="Örn: Butik Mağaza"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all bg-gray-50"
                                required
                            />
                        </div>
                    )}

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-600 ml-1">E-POSTA</label>
                        <input
                            type="email"
                            placeholder="vendor@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all bg-gray-50"
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-600 ml-1">ŞİFRE</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black outline-none transition-all bg-gray-50"
                            required
                        />
                    </div>



                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-black text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 active:scale-[0.98] shadow-lg mt-2"
                    >
                        {loading
                            ? "Bekleyiniz..."
                            : (isRegister ? "HESABI OLUŞTUR" : "GİRİŞ YAP")}
                    </button>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200"></span></div>
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400">VEYA</span></div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsRegister(!isRegister)}
                        className="text-sm font-bold text-gray-900 hover:text-gray-600 transition-colors text-center"
                    >
                        {isRegister
                            ? "Zaten mağazan var mı? Giriş Yap"
                            : "Henüz mağazan yok mu? Hemen Katıl"}
                    </button>
                    {!isRegister && (
                        <div className="text-center">
                            <span
                                onClick={() => navigate('/reset-password')}
                                className='text-gray-500 cursor-pointer hover:text-black text-xs font-semibold transition-colors'
                            >
                                Şifremi Unuttum?
                            </span>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default Login;