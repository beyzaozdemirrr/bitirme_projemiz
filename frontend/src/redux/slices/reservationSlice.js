import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const backendUrl = import.meta.env.VITE_BACKEND_URL;

const persistedService = localStorage.getItem('selectedService')
const persistedEmployee = localStorage.getItem('selectedEmployee')

const toLocalYMD = (dateObj) => {
    const y = dateObj.getFullYear()
    const m = String(dateObj.getMonth() + 1).padStart(2, '0')
    const d = String(dateObj.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

const parseHHMM = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number)
    return { h, m }
}

export const fetchSlots = createAsyncThunk(
    'reservation/fetchSlots',
    async ({ employeeId, date }, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${backendUrl}/api/reservations/slots`, {
                params: { employeeId, date }
            })

            const slots = res.data
            const now = new Date()
            const todayStr = toLocalYMD(now)

            if (date === todayStr) {
                return slots.map((slot) => {
                    const { h, m } = parseHHMM(slot.time)
                    const slotDate = new Date(now)
                    slotDate.setHours(h, m, 0, 0)

                    return {
                        ...slot,
                        available: Boolean(slot.available) && slotDate.getTime() > now.getTime()
                    }
                })
            }

            return slots
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || err.message)
        }
    }
)

export const createReservation = createAsyncThunk(
    'reservation/createReservation',
    async ({ employeeId, serviceId, date, time, clientId, shopId }, { rejectWithValue }) => {
        try {
            const res = await axios.post(
                `${backendUrl}/api/reservations`,
                {
                    shop: shopId,
                    employeeId,
                    serviceId,
                    date,
                    time,
                    client: clientId,
                },
                { withCredentials: true }
            )
            return res.data
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || err.message)
        }
    }
)

export const fetchClientReservations = createAsyncThunk(
    'reservation/fetchClientReservations',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${backendUrl}/api/reservations/client`,
                { withCredentials: true }
            )
            return res.data
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || err.message)
        }
    }
)

export const fetchVendorReservations = createAsyncThunk(
    'reservation/fetchVendorReservations',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${backendUrl}/api/reservations/vendor`,
                { withCredentials: true }
            )
            return res.data
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || err.message)
        }
    }
)

const initialState = {
    selectedService: persistedService ? JSON.parse(persistedService) : null,
    selectedEmployee: persistedEmployee ? JSON.parse(persistedEmployee) : null,

    slots: [],
    slotsLoading: false,
    slotsError: null,

    reservations: [],
    reservationsLoading: false,
    reservationsError: null,

    vendorReservations: [],
    vendorReservationsLoading: false,
    vendorReservationsError: null,

    createLoading: false,
    createError: null,
}

const reservationSlice = createSlice({
    name: "reservation",
    initialState,
    reducers: {
        setSelectedService: (state, action) => {
            state.selectedService = action.payload
            state.selectedEmployee = null
            localStorage.setItem('selectedService', JSON.stringify(action.payload))
            localStorage.removeItem('selectedEmployee')

            state.slots = []
            state.slotsError = null
        },
        setSelectedEmployee: (state, action) => {
            state.selectedEmployee = action.payload
            localStorage.setItem('selectedEmployee', JSON.stringify(action.payload))

            state.slots = []
            state.slotsError = null
        },
        clearReservation: (state) => {
            state.selectedService = null
            state.selectedEmployee = null
            state.slots = []
            state.slotsLoading = false
            state.slotsError = null
            state.createLoading = false
            state.createError = null

            localStorage.removeItem('selectedService')
            localStorage.removeItem('selectedEmployee')
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchSlots.pending, (state) => {
                state.slotsLoading = true
                state.slotsError = null
            })
            .addCase(fetchSlots.fulfilled, (state, action) => {
                state.slotsLoading = false
                state.slots = action.payload || []
            })
            .addCase(fetchSlots.rejected, (state, action) => {
                state.slotsLoading = false
                state.slotsError = action.payload || 'Slotlar alınamadı'
            })

            .addCase(createReservation.pending, (state) => {
                state.createLoading = true
                state.createError = null
            })
            .addCase(createReservation.fulfilled, (state) => {
                state.createLoading = false
            })
            .addCase(createReservation.rejected, (state, action) => {
                state.createLoading = false
                state.createError = action.payload || 'Rezervasyon oluşturulamadı'
            })

            .addCase(fetchClientReservations.pending, (state) => {
                state.reservationsLoading = true
                state.reservationsError = null
            })
            .addCase(fetchClientReservations.fulfilled, (state, action) => {
                state.reservationsLoading = false
                state.reservations = action.payload.reservations || action.payload || []
            })
            .addCase(fetchClientReservations.rejected, (state, action) => {
                state.reservationsLoading = false
                state.reservationsError = action.payload || 'Rezervasyonlar alınamadı'
            })

            .addCase(fetchVendorReservations.pending, (state) => {
                state.vendorReservationsLoading = true
                state.vendorReservationsError = null
            })
            .addCase(fetchVendorReservations.fulfilled, (state, action) => {
                state.vendorReservationsLoading = false
                state.vendorReservations = action.payload.reservations || action.payload || []
            })
            .addCase(fetchVendorReservations.rejected, (state, action) => {
                state.vendorReservationsLoading = false
                state.vendorReservationsError = action.payload || 'Vendor rezervasyonları alınamadı'
            })
    }
})

export default reservationSlice.reducer
export const {
    setSelectedEmployee,
    setSelectedService,
    clearReservation
} = reservationSlice.actions