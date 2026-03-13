import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from 'react';
import { fetchVendorShop } from './redux/slices/shopSlice'; 
// DİKKAT: Birazdan oluşturacağın veya authSlice içine ekleyeceğin aksiyon:
import { fetchVendorData } from './redux/slices/authSlice'; 

import Login from './pages/Login.jsx'
import Add from './pages/Add.jsx'
import Randevu from './pages/Randevu.jsx'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import EmailVerify from './pages/EmailVerify.jsx'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- LAYOUTS ---

const PanelLayout = ({ isLogged }) => {
  if (!isLogged) return <Navigate to="/" replace />;

  return (
    <div>
      <Navbar />
      <hr />
      <div className='flex w-full'>
        <Sidebar />
        <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
          <Outlet /> 
        </div>
      </div>
    </div>
  );
};

const StandaloneLayout = () => (
  <div className='w-full min-h-screen text-gray-600 text-base'>
    <Outlet />
  </div>
);

// --- APP ---

const App = () => {
  const dispatch = useDispatch();
  // vendor bilgisini de state'ten çekiyoruz
  const { isAuthenticated, vendor } = useSelector((state) => state.auth);
  const { vendorShop } = useSelector((state) => state.shop);
  
  // Patron artık tamamen Redux state'i
  const isLogged = isAuthenticated;

  // 1. SİHİRLİ EFEKT: Sayfa yenilenince Vendor kimlik bilgilerini (isAccountVerified dahil) çek
  useEffect(() => {
    const hasToken = localStorage.getItem('isVendorLogged') === 'true';
    if (hasToken && !vendor) {
      dispatch(fetchVendorData()); // Bu thunk veriyi çekip isAuthenticated'ı true yapacak
    }
  }, [dispatch, vendor]);

  // 2. SİHİRLİ EFEKT: Mağaza verileri eksikse onları da tamamla
  useEffect(() => {
    if (isLogged && !vendorShop) {
      dispatch(fetchVendorShop());
    }
  }, [isLogged, vendorShop, dispatch]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        
        {/* Bağımsız Sayfalar */}
        <Route element={<StandaloneLayout />}>
          {/* Giriş yapmışsa login'e girmesin, direkt add sayfasına */}
          <Route path='/' element={isLogged ? <Navigate to="/add" /> : <Login />} />
          <Route path='/reset-password' element={<ResetPassword />} />
          <Route path='/email-verify' element={<EmailVerify />} />
        </Route>

        {/* Panel Sayfaları */}
        <Route element={<PanelLayout isLogged={isLogged} />}>
          <Route path='/add' element={<Add />} />
          <Route path='/list' element={<Randevu />} />
        </Route>

        {/* Yanlış Yollar */}
        <Route path='*' element={<Navigate to="/" />} />

      </Routes>
    </>
  );
}

export default App;