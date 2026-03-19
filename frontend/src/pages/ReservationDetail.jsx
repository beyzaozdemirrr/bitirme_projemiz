import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { fetchShopData } from '../redux/slices/shopSlice'
import { fetchSlots, createReservation } from '../redux/slices/reservationSlice'

// Lokal YYYY-MM-DD (UTC kayması yapmaz)
const toLocalYMD = (dateObj) => {
    const y = dateObj.getFullYear()
    const m = String(dateObj.getMonth() + 1).padStart(2, '0')
    const d = String(dateObj.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

const ReservationDetail = () => {
    const dispatch = useDispatch()
    const { shopId } = useParams()

    const { shopData } = useSelector((state) => state.shop)

    const {
        selectedService,
        selectedEmployee,
        slots,
        slotsLoading,
        slotsError,
        createLoading,
        createError,
    } = useSelector((state) => state.reservation)

    const clientId = useSelector((state) => state.user?.user?.id)

    const [selectedDate, setSelectedDate] = useState(null)
    const [selectedTime, setSelectedTime] = useState(null)
    const [showConfirmModal, setShowConfirmModal] = useState(false)

    // Shop datasını çek
    useEffect(() => {
        if (!shopData) dispatch(fetchShopData(shopId))
    }, [dispatch, shopId, shopData])

    // Dinamik 7 günlük tarih listesi
    const dates = useMemo(() => {
        const today = new Date()
        const next7Days = []

        for (let i = 0; i < 7; i++) {
            const d = new Date(today)
            d.setDate(today.getDate() + i)

            next7Days.push({
                fullDate: toLocalYMD(d),
                day: d.getDate(),
                weekday: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
            })
        }

        return next7Days
    }, [])

    // Çalışan ve tarih seçilince slotları getir
    useEffect(() => {
        if (!selectedEmployee || !selectedDate) return

        dispatch(fetchSlots({ employeeId: selectedEmployee._id, date: selectedDate }))
        setSelectedTime(null)
    }, [dispatch, selectedEmployee, selectedDate])

    // İlk butona basınca sadece modal aç
    const handleReservation = () => {
        if (!selectedEmployee || !selectedService || !selectedDate || !selectedTime) return
        setShowConfirmModal(true)
    }

    // Modal içinden gerçekten onaylanınca backend tetikle
    const confirmReservation = async () => {
        try {
            await dispatch(
                createReservation({
                    shopId,
                    employeeId: selectedEmployee._id,
                    serviceId: selectedService._id,
                    date: selectedDate,
                    time: selectedTime,
                    clientId,
                    price
                })
            ).unwrap()

            setShowConfirmModal(false)

            // Başarılıysa slotları yenile
            dispatch(fetchSlots({ employeeId: selectedEmployee._id, date: selectedDate }))
            setSelectedTime(null)
            setSelectedDate(null)

            alert('Randevu başarıyla alındı!')
        } catch (err) {
            setShowConfirmModal(false)
            alert(typeof err === 'string' ? err : 'Randevu alınamadı!')
        }
    }

    if (!selectedEmployee) {
        return (
            <div className="p-6 text-gray-500 text-center">
                Lütfen bir çalışan seçin
            </div>
        )
    }

    return (
        <>
            <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg w-full flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Resim */}
                <div className="w-full md:w-auto flex justify-center md:block">
                    <img
                        src={selectedEmployee.image}
                        alt={selectedEmployee.name}
                        className="w-36 h-36 md:w-48 md:h-48 object-cover rounded-xl"
                    />
                </div>

                {/* Detaylar */}
                <div className="flex-1 flex flex-col gap-4 items-center md:items-start">
                    {/* İsim & Açıklama */}
                    <div className="text-center md:text-left">
                        <h2 className="text-xl md:text-2xl font-bold">
                            {selectedEmployee.name}
                        </h2>

                        <p className="text-gray-500 text-sm md:text-base mt-1">
                            {selectedEmployee.description}
                        </p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                            {selectedEmployee.services?.map((serviceId) => {
                                const service = shopData?.services?.find(
                                    (s) => (s._id || s.id) === serviceId
                                )

                                if (!service) return null

                                return (
                                    <span
                                        key={service._id || service.id}
                                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs md:text-sm"
                                    >
                                        {service.name}
                                    </span>
                                )
                            })}
                        </div>
                    </div>

                    {/* Hizmet */}
                    <div className="flex flex-col md:flex-row md:gap-2 items-center md:items-start text-sm md:text-lg">
                        <p className="font-medium">Alınacak Hizmet:</p>
                        <span className="text-gray-500">
                            {selectedService?.name || '-'}
                        </span>
                    </div>

                    {/* Fiyat */}
                    <div className="flex flex-col md:flex-row md:gap-2 items-center md:items-start text-sm md:text-lg">
                        <p className="font-medium">Fiyat:</p>
                        <span className="text-gray-500">
                            {selectedService?.price ?? '-'} TL
                        </span>
                    </div>

                    {/* Randevu */}
                    <div className="mt-3 w-full">
                        <p className="font-medium mb-2 text-center md:text-left">
                            Randevu Seç
                        </p>

                        {/* Tarihler */}
                        <div className="flex flex-wrap gap-3 py-2 mb-3 text-left md:justify-start">
                            {dates.map((d) => (
                                <button
                                    key={d.fullDate}
                                    onClick={() => setSelectedDate(d.fullDate)}
                                    className={`min-w-[68px] h-18 flex flex-col items-center justify-center rounded-lg border transition
                                    ${selectedDate === d.fullDate
                                            ? 'bg-blue-500 text-white border-blue-500'
                                            : 'border-gray-300 text-gray-700 hover:border-blue-400'
                                        }`}
                                >
                                    <span className="text-base md:text-lg font-semibold">
                                        {d.day}
                                    </span>
                                    <span className="text-xs md:text-sm">
                                        {d.weekday}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Slot loading/error */}
                        {slotsError && (
                            <div className="text-sm text-red-500 mb-2">
                                {slotsError}
                            </div>
                        )}

                        {/* Saatler */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 place-items-center md:place-items-start">
                            {!selectedDate ? (
                                <div className="text-gray-500 text-sm col-span-2 md:col-span-4">
                                    Lütfen bir gün seçin.
                                </div>
                            ) : slotsLoading ? (
                                <div className="text-gray-500 text-sm col-span-2 md:col-span-4">
                                    Saatler yükleniyor...
                                </div>
                            ) : (slots?.length ?? 0) === 0 ? (
                                <div className="text-gray-500 text-sm col-span-2 md:col-span-4">
                                    Bu gün için saat bulunamadı.
                                </div>
                            ) : (
                                slots.map((slot) => (
                                    <button
                                        key={slot.time}
                                        onClick={() => setSelectedTime(slot.time)}
                                        disabled={!slot.available}
                                        className={`w-full px-3 py-2 md:py-1 rounded-full border text-sm transition
                                        ${selectedTime === slot.time
                                                ? 'bg-blue-500 text-white border-blue-500'
                                                : slot.available
                                                    ? 'border-gray-300 text-gray-700 hover:border-blue-400'
                                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed border-gray-200'
                                            }`}
                                    >
                                        {slot.time}
                                    </button>
                                ))
                            )}
                        </div>

                        {createError && (
                            <div className="text-sm text-red-500 mb-2">
                                {createError}
                            </div>
                        )}

                        {/* BUTON */}
                        <div className="flex justify-center">
                            <button
                                disabled={!selectedDate || !selectedTime || createLoading}
                                onClick={handleReservation}
                                className={`w-full md:w-64 py-3 rounded-full text-white text-base md:text-lg transition
                                ${selectedDate && selectedTime && !createLoading
                                        ? 'bg-blue-500 hover:bg-blue-600'
                                        : 'bg-gray-300 cursor-not-allowed'
                                    }`}
                            >
                                {createLoading ? 'Gönderiliyor...' : 'Randevu Al'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Onay Modalı */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6">
                        <div className="text-center">
                            <h2 className="text-xl font-semibold text-gray-800">
                                Randevuyu Onayla
                            </h2>
                            <p className="text-sm text-gray-500 mt-2">
                                Seçtiğiniz randevu bilgilerini kontrol edin.
                            </p>
                        </div>

                        <div className="mt-6 space-y-3">
                            <div className="flex justify-between border-b pb-2 gap-4">
                                <span className="text-gray-500">Çalışan</span>
                                <span className="font-medium text-gray-800 text-right">
                                    {selectedEmployee?.name}
                                </span>
                            </div>

                            <div className="flex justify-between border-b pb-2 gap-4">
                                <span className="text-gray-500">Hizmet</span>
                                <span className="font-medium text-gray-800 text-right">
                                    {selectedService?.name}
                                </span>
                            </div>

                            <div className="flex justify-between border-b pb-2 gap-4">
                                <span className="text-gray-500">Tarih</span>
                                <span className="font-medium text-gray-800 text-right">
                                    {selectedDate}
                                </span>
                            </div>

                            <div className="flex justify-between border-b pb-2 gap-4">
                                <span className="text-gray-500">Saat</span>
                                <span className="font-medium text-gray-800 text-right">
                                    {selectedTime}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">Fiyat</span>
                                <span className="font-medium text-gray-800 text-right">
                                    {selectedService?.price} TL
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 rounded-full border border-gray-300 py-3 text-gray-700 hover:bg-gray-100 transition"
                            >
                                Vazgeç
                            </button>

                            <button
                                onClick={confirmReservation}
                                disabled={createLoading}
                                className="flex-1 rounded-full bg-blue-500 py-3 text-white hover:bg-blue-600 transition disabled:bg-blue-300"
                            >
                                {createLoading ? 'Gönderiliyor...' : 'Onayla'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default ReservationDetail