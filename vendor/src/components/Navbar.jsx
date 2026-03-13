import React from 'react'
import { assets } from '../assets/assets'
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from 'react-router-dom'
import { logoutVendor } from '../redux/slices/authSlice';

const Navbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Redux'tan vendor verilerini alıyoruz
  const { vendor } = useSelector((state) => state.auth);

  // Navbar.jsx
const logoutHandler = async () => {
  try {
    // 1. ÖNCE kilitleri açıyoruz (App.jsx'in kafası karışmasın)
    localStorage.removeItem('isVendorLogged');
    localStorage.removeItem('token'); 

  
    dispatch(logoutVendor());

    
    navigate('/'); 
    
  } catch (err) {
    console.error("Çıkış hatası:", err);
    localStorage.clear(); 
    navigate('/');
  }
};

  return (
    <div className='flex items-center py-2 px-[4%] justify-between relative bg-white border-b border-gray-100 shadow-sm'>
      {/* Logo Bölümü */}
      <img 
        onClick={() => navigate('/')} 
        className='w-[max(10%,80px)] cursor-pointer' 
        src={assets.logo} 
        alt="Logo" 
      />

      <div className='flex items-center gap-4'>
        <div className='group relative flex items-center gap-3 cursor-pointer'>
          
          

          {/* Profil İkonu (Zarif w-7 Boyutu) */}
          <div className='w-7 h-7 flex items-center justify-center rounded-full shadow-sm border border-gray-200 overflow-hidden bg-gray-50'>
            <img 
              className='w-full h-full object-cover' 
              src={assets.profileIcon} 
              alt="Profile" 
            />
          </div>
          
          <img className='w-2.5 opacity-50' src={assets.dropdown_icon} alt="" />

          {/* Dropdown Menu */}
          <div className="absolute top-full right-0 mt-2 w-44 bg-white shadow-xl rounded-lg opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50 border border-gray-100 overflow-hidden">
            <ul className="list-none m-0">
              
              {!vendor?.isAccountVerified && (
                <li 
                  onClick={() => navigate('/email-verify')}
                  className="px-4 py-3 text-[13px] hover:bg-indigo-50 cursor-pointer text-indigo-600 font-semibold border-b border-gray-50 flex items-center gap-2"
                >
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
                  Hesabı Onayla
                </li>
              )}
              
              <li
                onClick={logoutHandler}
                className="px-4 py-3 text-[13px] hover:bg-red-50 cursor-pointer text-red-500 font-medium transition-colors"
              >
                Çıkış Yap
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Navbar