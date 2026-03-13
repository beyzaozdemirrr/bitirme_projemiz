import { useEffect } from 'react'
import { Routes, Route, Outlet } from 'react-router-dom' // Outlet eklendi
import Navbar from './components/Navbar'
import Home from './pages/Home.jsx'
import Shops from './pages/Shops.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Shop from './pages/Shop.jsx'
import Footer from './components/Footer.jsx'
import MakeReservation from './pages/MakeReservation.jsx'
import ReservationDetail from './pages/ReservationDetail.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import EmailVerify from './pages/EmailVerify.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import { useDispatch } from 'react-redux'
import { fetchClientData } from './redux/slices/clientSlice.js'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- LAYOUT BİLEŞENLERİ ---

// Navbar ve Footer içeren ana düzen
const MainLayout = () => (
  <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]'>
    <Navbar />
    <Outlet /> {/* Alt sayfalar buraya gelecek */}
    <Footer />
  </div>
);

// Sade düzen (Navbar/Footer yok)
const AuthLayout = () => (
  <div className='w-full min-h-screen'>
    <Outlet /> {/* EmailVerify ve ResetPassword buraya gelecek */}
  </div>
);

// --- APP BİLEŞENİ ---

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchClientData());
  }, [dispatch]);

  return (
    <>
      <ToastContainer />
      <Routes>
        {/* GRUP 1: Navbar ve Footer OLMAYAN sayfalar */}
        <Route element={<AuthLayout />}>
          <Route path='/email-verify' element={<EmailVerify />} />
          <Route path='/reset-password' element={<ResetPassword />} />
        </Route>

        {/* GRUP 2: Navbar ve Footer OLAN sayfalar */}
        <Route element={<MainLayout />}>
          <Route path='/' element={<Home />} />
          <Route path='/shops/:salonType?/:city?/:district?' element={<Shops />} />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/login' element={<Login />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/shop/:shopId' element={<Shop />} />
          <Route path='/shop/:shopId/make-reservation' element={<MakeReservation />} />
          <Route path='/shop/:shopId/make-reservation/:service/:serviceId/:employee/:employeeId' element={<ReservationDetail />} />
        </Route>

        <Route path="*" element={<div>Sayfa Bulunamadı</div>} />
      </Routes>
    </>
  );
}

export default App;