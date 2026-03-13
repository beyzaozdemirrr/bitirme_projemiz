import React, { useState } from 'react'
import { Link, NavLink, useNavigate , useLocation} from 'react-router-dom'
import { assets } from '../assets/assets'
import { useDispatch, useSelector } from 'react-redux'
import { logoutClient } from '../redux/slices/authSlice.js';




const Navbar = () => {

    const navigate = useNavigate()

    const dispatch = useDispatch()
    const { resetFilters } = useSelector(state => state.filter)
    const { user } = useSelector((state) => state.user); // userSlice'tan gelen (fetchClientData)
    const location = useLocation()
    const [visible, setVisible] = useState(false)
    const isVerified = user?.isAccountVerified ;
    const handleLogout = async () => {
        await dispatch(logoutClient());
        
        window.location.replace('/');
    };


    return (
        <div className='flex items-center justify-between py-5 '>
            <Link to='/'><h1 className='text-2xl'>BE-NICE</h1></Link>
            <ul className='hidden sm:flex gap-5 text-md text-gray-700'>
                <NavLink to='/'>
                    <p>HOME</p>
                    <hr className='w-2/4 border-none h-[1.5px] bg-gray-700 hidden mx-auto' />
                </NavLink>
                <NavLink to='/shops' onClick={() => dispatch(resetFilters())} >
                    <p >SHOPS</p>
                    <hr className='w-2/4 border-none h-[1.5px] bg-gray-700 hidden mx-auto' />
                </NavLink>
                <NavLink to='/about'>
                    <p>ABOUT</p>
                    <hr className='w-2/4 border-none h-[1.5px] bg-gray-700 hidden mx-auto' />
                </NavLink>
                <NavLink to='/contact'>
                    <p>CONTACT</p>
                    <hr className='w-2/4 border-none h-[1.5px] bg-gray-700 hidden mx-auto' />
                </NavLink>
            </ul>
            <div className='flex items-center gap-6'>
                <div className="flex items-center gap-6">
                    {user?.name ? (
                        <div className="relative group">
                            <div className="w-8 h-8 flex justify-center items-center rounded-full bg-black text-white cursor-pointer">
                                {user.name.charAt(0).toUpperCase()}
                            </div>

                            {/* Dropdown */}
                            <div className="absolute right-0 mt-2 w-40 bg-white shadow-md rounded-md opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50 border border-gray-100">
   <ul className="list-none m-0 p-2">{location.pathname !== '/profile' &&
    <li 
                                            onClick={() => navigate('/profile')}
                                            className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer text-gray-700 font-medium border-b border-gray-50 flex items-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                            </svg>
                                            Profilim
                                        </li>}
            {/* 3. ADIM: Yeni oluşturduğumuz isVerified değişkenine göre kontrol yapıyoruz */}
            {!isVerified && user?.name && (
                <li 
                    onClick={() => navigate('/email-verify')}
                    className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer text-indigo-600 font-medium border-b border-gray-50"
                >
                    Verify Email
                </li>
            )}
            
            <li
                onClick={handleLogout}
                className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer text-red-500"
            >
                Çıkış Yap
            </li>
        </ul>
</div>
                        </div>
                    ) : (
                        <img
                            onClick={() => navigate('/login')}
                            className="w-5 cursor-pointer"
                            src={assets.profileIcon}
                            alt=""
                        />
                    )}

                </div>
                <img onClick={() => setVisible(true)} src={assets.menuIcon} className='w-5 cursor-pointer sm:hidden' alt="" />
            </div>

            {/* Mobil uyumlu */}

            <div className={`absolute top-0 right-0 bottom-0 overflow-hidden  bg-white transition-all ${visible ? 'w-full' : 'w-0'}`} >
                <div className='flex flex-col text-gray-600 font-medium'>
                    <div onClick={() => setVisible(false)} className='flex items-center gap-4 p-3 cursor-pointer'>
                        <img className='h-4 rotate-180' src={assets.dropdownIcon} alt="" />
                        <p>Back</p>
                    </div>
                    <NavLink onClick={() => setVisible(false)} className='py-2 pl-6 border' to='/'>HOME</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-2 pl-6 border' to='/shops'>SHOPS</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-2 pl-6 border' to='/about'>ABOUT</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-2 pl-6 border' to='/contact'>CONTACT</NavLink>
                </div>
            </div>
        </div >
    )
}

export default Navbar