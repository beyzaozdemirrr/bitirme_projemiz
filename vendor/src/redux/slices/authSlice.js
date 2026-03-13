import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from 'axios'

export const registerVendor = createAsyncThunk(
    "auth/registerVendor",
    async ({ name, email, password }, { rejectWithValue }) => {
        try {

            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/register`,
                { name, email, password },
                { withCredentials: true }
            );
            if (!response.data.success) {
                return rejectWithValue(response.data.message);
            }

            return response.data

        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
)

export const loginVendor = createAsyncThunk(
    "auth/loginVendor",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/login`,
                { email, password },
                { withCredentials: true }
            );
            if (!response.data.success) {
                return rejectWithValue(response.data.message);
            }
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message );

        }
    }
)

export const logoutVendor = createAsyncThunk(
    "auth/logoutUser",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/logout`,
                {},
                { withCredentials: true }
            );
            return response.data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)
// authSlice.js içine ekle

// OTP Gönder (Doğrulama için)
export const sendVerifyOtp = createAsyncThunk(
    "auth/sendVerifyOtp",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/send-verify-otp`,
                {},
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message);
        }
    }
);
export const verifyEmailVendor = createAsyncThunk(
    "auth/verifyEmailVendor",
    async ({ otp }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/verify-account`,
                { otp },
                { withCredentials: true }
            );
            if (!response.data.success) {
                return rejectWithValue(response.data.message);
            }
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

// Şifre Sıfırlama OTP Gönder
export const sendResetOtp = createAsyncThunk(
    "auth/sendResetOtp",
    async (email, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/send-reset-otp`,
                { email }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

// Yeni Şifreyi Kaydet
export const resetPassword = createAsyncThunk(
    "auth/resetPassword",
    async ({ email, otp, newPassword }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/reset-password`,
                { email, otp, newPassword }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message);
        }
    }
);
export const verifyResetOtp = createAsyncThunk(
    "auth/verifyResetOtp",
    async ({ email, otp }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/vendor/verify-reset-otp`,
                { email, otp }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);
// redux/slices/authSlice.js içine ekle
// authSlice.js içindeki fetchVendorData thunk'ı
export const fetchVendorData = createAsyncThunk(
    "auth/fetchVendorData",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                // DİKKAT: /api/auth yerine /api/user oldu!
                `${import.meta.env.VITE_BACKEND_URL}/api/user/vendor/get-vendor`, 
                { withCredentials: true }
            );
            return response.data; 
        } catch (error) {
            return rejectWithValue(error.response?.data?.message);
        }
    }
);



const authSlice = createSlice({
    name: "auth",
    initialState: {
        isAuthenticated: localStorage.getItem('isVendorLogged') === 'true',
        loading: false,
        vendor: null,
        error: null,
    },
    reducers: {

    },
    extraReducers: (builder) => {
            builder
                /* LOGIN */
                .addCase(loginVendor.pending, (state) => {
                    state.loading = true;
                    state.error = null;
                })
                .addCase(loginVendor.fulfilled, (state, action) => {
                    state.loading = false;
                    state.isAuthenticated = true;
                    state.vendor = action.payload.user;
                    state.error = null;
                })
                .addCase(loginVendor.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload; // "Invalid password" artık burada!
                })
    
                /* REGISTER */
                .addCase(registerVendor.pending, (state) => {
                    state.loading = true;
                    state.error = null;
                })
                .addCase(registerVendor.fulfilled, (state, action) => {
                    state.loading = false;
                    state.isAuthenticated = true;
                    state.vendor = action.payload.user;
                    state.error = null;
                })
                .addCase(registerVendor.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
    
                /* LOGOUT */
                .addCase(logoutVendor.pending, (state) => {
                    state.loading = true;
                    state.error = null;
                })
                .addCase(logoutVendor.fulfilled, (state) => {
                    state.loading = false;
                    state.isAuthenticated = false;
                    state.vendor = null;
                })
                .addCase(logoutVendor.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
                /* OTP Gönder (Doğrulama için) */
                // extraReducers içine builder.addCase zincirine şunları ekle:
    
                /* SEND VERIFY OTP */
                .addCase(sendVerifyOtp.pending, (state) => { state.loading = true; })
                .addCase(sendVerifyOtp.fulfilled, (state) => { state.loading = false; })
                .addCase(sendVerifyOtp.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
    
                /* VERIFY EMAIL */
                .addCase(verifyEmailVendor.pending, (state) => { state.loading = true; })
                /* VERIFY EMAIL */
.addCase(verifyEmailVendor.fulfilled, (state, action) => { 
    state.loading = false;
    // Client tarafındaki gibi success kontrolü yapalım
    if (action.payload.success) {
        if (state.vendor) {
            state.vendor.isAccountVerified = true; // ✅ State'i elle güncelle
        }
    }
})
                .addCase(verifyEmailVendor.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
                /* SEND RESET OTP */
                .addCase(sendResetOtp.pending, (state) => { state.loading = true; })
                .addCase(sendResetOtp.fulfilled, (state) => { state.loading = false; })
                .addCase(sendResetOtp.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
    
                /* RESET PASSWORD */
                .addCase(resetPassword.pending, (state) => { state.loading = true; })
                .addCase(resetPassword.fulfilled, (state) => { state.loading = false; })
                .addCase(resetPassword.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
                .addCase(verifyResetOtp.pending, (state) => { state.loading = true; })
                .addCase(verifyResetOtp.fulfilled, (state) => { state.loading = false; })
                .addCase(verifyResetOtp.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                })
    .addCase(fetchVendorData.fulfilled, (state, action) => {
    state.isAuthenticated = true;
    state.vendor = action.payload.user; 
})
        },
});


export default authSlice.reducer;
