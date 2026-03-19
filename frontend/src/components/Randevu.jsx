import React, { useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchClientReservations } from '../redux/slices/reservationSlice';
import { fetchClientData } from '../redux/slices/clientSlice';

const Randevu = () => {
    const dispatch = useDispatch();
    const { reservations, reservationsLoading, reservationsError } = useSelector((state) => state.reservation);
    const [filtre, setFiltre] = useState('yaklasan');

    useEffect(() => {
        dispatch(fetchClientReservations());
    }, [dispatch]);

    const getTarih = (dateStr) => {
        const d = new Date(dateStr);
        return {
            ay: d.toLocaleDateString('tr-TR', { month: 'short' }).toUpperCase(),
            gun: d.getDate()
        };
    };

    const filtrelenmis = useMemo(() => {
        const randevular = reservations || [];
        const simdi = new Date();

        return randevular.filter((r) => {
            if (!r.date || !r.time) return false;

            // r.date = "2026-03-22"
            // r.time = "10:00"
            const randevuDateTime = new Date(`${r.date}T${r.time}:00`);

            if (filtre === 'yaklasan') {
                return randevuDateTime >= simdi && r.status !== 'cancelled';
            }

            if (filtre === 'gecmis') {
                return (
                    randevuDateTime < simdi ||
                    r.status === 'completed' ||
                    r.status === 'cancelled'
                );
            }

            return true;
        });
    }, [reservations, filtre]);

    const getDurumText = (status) => {
        switch (status) {
            case 'active':
                return 'AKTİF';
            case 'completed':
                return 'TAMAMLANDI';
            case 'cancelled':
                return 'İPTAL EDİLDİ';
            default:
                return status;
        }
    };

    const getDurumClass = (status) => {
        switch (status) {
            case 'completed':
                return 'bg-green-50 text-green-600 border-green-100';
            case 'cancelled':
                return 'bg-red-50 text-red-500 border-red-100';
            case 'active':
                return 'bg-purple-50 text-purple-600 border-purple-100';
            default:
                return 'bg-gray-50 text-gray-500 border-gray-100';
        }
    };

    if (reservationsLoading) {
        return (
            <div className="w-full animate-fadeIn pb-24 lg:pb-0">
                <div className="text-center p-16 bg-white rounded-xl border-2 border-dashed border-gray-100 text-gray-300 font-bold uppercase tracking-widest text-xs">
                    Randevular yükleniyor...
                </div>
            </div>
        );
    }

    if (reservationsError) {
        return (
            <div className="w-full animate-fadeIn pb-24 lg:pb-0">
                <div className="text-center p-16 bg-white rounded-xl border-2 border-dashed border-red-100 text-red-400 font-bold uppercase tracking-widest text-xs">
                    {reservationsError}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full animate-fadeIn pb-24 lg:pb-0">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
                <div>
                    <h2 className="text-2xl text-gray-800 tracking-tighter uppercase">
                        Randevu Takip Sistemi
                    </h2>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">
                        Sistem üzerindeki aktif randevularınız
                    </p>
                </div>

                <div className="bg-gray-100 p-1 rounded-lg flex gap-1 shadow-inner">
                    <button
                        onClick={() => setFiltre('yaklasan')}
                        className={`px-6 py-2 rounded-md text-[10px] font-black transition-all duration-300 ${filtre === 'yaklasan'
                            ? 'bg-white shadow-sm text-[#8B5CF6]'
                            : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        YAKLAŞANLAR
                    </button>
                    <button
                        onClick={() => setFiltre('gecmis')}
                        className={`px-6 py-2 rounded-md text-[10px] font-black transition-all duration-300 ${filtre === 'gecmis'
                            ? 'bg-white shadow-sm text-[#8B5CF6]'
                            : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        GEÇMİŞ
                    </button>
                </div>
            </div>

            <div className="grid gap-4">
                {filtrelenmis.length > 0 ? (
                    filtrelenmis.map((r) => {
                        const { ay, gun } = getTarih(r.date);

                        return (
                            <div
                                key={r._id}
                                className="group bg-white p-5 border border-gray-100 rounded-xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:border-purple-200 hover:shadow-md transition-all duration-300"
                            >
                                <div className="flex items-center gap-6 lg:gap-10 w-full">
                                    <div className="bg-[#F5F3FF] px-4 py-3 rounded-xl text-center min-w-[80px] lg:min-w-[90px] border border-[#E9E4FF] group-hover:bg-[#8B5CF6] transition-colors duration-300">
                                        <p className="text-[9px] font-black text-[#A78BFA] group-hover:text-purple-200 uppercase tracking-widest">
                                            {ay}
                                        </p>
                                        <p className="text-2xl font-black text-[#7C3AED] group-hover:text-white leading-none mt-1">
                                            {gun}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 lg:gap-12 flex-1 text-sm font-bold">
                                        <div className="flex flex-col gap-1">
                                            <p className="text-[9px] text-gray-300 uppercase font-black tracking-widest">
                                                Mağaza
                                            </p>
                                            <p className="text-gray-800 font-bold">
                                                {r.shopName || 'Mağaza adı yok'}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[9px] text-gray-300 uppercase font-black tracking-widest">
                                                Hizmet
                                            </p>
                                            <p className="text-gray-600 font-semibold">
                                                {r.serviceName || 'Hizmet yok'}
                                            </p>
                                        </div>

                                        <div className="hidden sm:flex flex-col gap-1">
                                            <p className="text-[9px] text-gray-300 uppercase font-black tracking-widest">
                                                Çalışan
                                            </p>
                                            <p className="text-gray-600 flex items-center gap-2 font-semibold">
                                                <span className="w-2 h-2 rounded-full bg-[#00D084]"></span>
                                                {r.employeeName || 'Çalışan yok'}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[9px] text-gray-300 uppercase font-black tracking-widest">
                                                Saat
                                            </p>
                                            <p className="text-[#8B5CF6] text-lg font-black">
                                                {r.time}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 w-full md:w-auto">
                                    <span
                                        className={`px-4 py-1.5 rounded-md text-[9px] font-black tracking-widest uppercase border ${getDurumClass(r.status)}`}
                                    >
                                        {getDurumText(r.status)}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center p-16 bg-white rounded-xl border-2 border-dashed border-gray-100 text-gray-300 font-bold uppercase tracking-widest text-xs">
                        Gösterilecek randevu bulunmuyor
                    </div>
                )}
            </div>
        </div>
    );
};

export default Randevu;