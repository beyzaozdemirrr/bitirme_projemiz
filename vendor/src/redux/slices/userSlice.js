import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

/* VENDOR VERİLERİNİ ÇEK (F5 SORUNUNU ÇÖZEN YER) */
export const fetchVendorData = createAsyncThunk(
    "vendor/fetchVendorData",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${backendUrl}/api/auth/vendor/get-vendor`, // Backend'deki profil endpoint'in
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

const userSlice = createSlice({
    name: "vendor",
    initialState: {
        vendor: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchVendorData.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchVendorData.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload.success) {
                    state.vendor = action.payload.user; // Backend'den gelen 'user' verisi
                }
            })
            .addCase(fetchVendorData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default userSlice.reducer;