import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from 'axios'

/* LOGIN */
export const loginClient = createAsyncThunk(
    "auth/loginClient",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/login`,
                { email, password },
                { withCredentials: true }
            );

            // 🔥 Backend success: false dönse bile Axios buraya (try) girer.
            // Bu yüzden gelen verideki success alanını kontrol ediyoruz:
            if (response.data.success === false) {
                // Eğer success false ise, backend'deki 'message'ı alıp rejected state'ine fırlatıyoruz.
                return rejectWithValue(response.data.message);
            }

            // Her şey yolundaysa datayı dönüyoruz (fulfilled)
            return response.data; 

        } catch (error) {
            // Eğer internet koptuysa veya backend 400-500 hatası fırlattıysa burası çalışır.
            return rejectWithValue(
                error.response?.data?.message || "Sunucuya bağlanılamadı kanka!"
            );
        }
    }
);


/* REGISTER */
/* REGISTER */
export const registerClient = createAsyncThunk(
    "auth/registerUser",
    async ({ name, email, password }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/register`,
                { name, email, password },
                { withCredentials: true }
            );

            // 🔥 KRİTİK NOKTA: Backend 200 dönse bile success false olabilir
            if (response.data.success === false) {
                return rejectWithValue(response.data.message);
            }

            return response.data;
        } catch (error) {
            // Network hataları veya 400/500 hataları için
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);
export const logoutClient = createAsyncThunk(
    "auth/logoutUser",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/logout`,
                {},
                { withCredentials: true }
            );
            return response.data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)
export const sendVerifyOtp = createAsyncThunk(
            "auth/sendVerifyOtp",
            async (_, { rejectWithValue }) => {
                try {
                    const response = await axios.post(
                        `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/send-verify-otp`,
                        {},
                        { withCredentials: true }
                    );
                    return response.data;
                } catch (error) {
                    return rejectWithValue(error.response?.data?.message || error.message);
                }
            }
        );

        /* Email Doğrula (OTP Onaylama) */
        export const verifyEmailClient = createAsyncThunk(
            "auth/verifyEmailClient",
            async ({ otp }, { rejectWithValue }) => {
                try {
                    const response = await axios.post(
                        `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/verify-account`,
                        { otp },
                        { withCredentials: true }
                    );
                    return response.data;
                } catch (error) {
                    return rejectWithValue(error.response?.data?.message || error.message);
                }
            }
        );
        /* Şifre Sıfırlama OTP Gönder */
export const sendResetOtp = createAsyncThunk(
    "auth/sendResetOtp",
    async (email, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/send-reset-otp`,
                { email }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

/* Yeni Şifreyi Kaydet */
export const resetPassword = createAsyncThunk(
    "auth/resetPassword",
    async ({ email, otp, newPassword }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/reset-password`,
                { email, otp, newPassword }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);
export const verifyResetOtp = createAsyncThunk(
    "auth/verifyResetOtp",
    async ({ email, otp }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/client/verify-reset-otp`,
                { email, otp }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState: {
        isAuthenticated: false,
        loading: false,
        client: null,
        error: null,
    },
    reducers: {

    },
    extraReducers: (builder) => {
        builder
            /* LOGIN */
            .addCase(loginClient.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginClient.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.client = action.payload.user;
                state.error = null;
            })
            .addCase(loginClient.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload; // "Invalid password" artık burada!
            })

            /* REGISTER */
            .addCase(registerClient.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerClient.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.client = action.payload.user;
                state.error = null;
            })
            .addCase(registerClient.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            /* LOGOUT */
            .addCase(logoutClient.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(logoutClient.fulfilled, (state) => {
                state.loading = false;
                state.isAuthenticated = false;
                state.client = null;
            })
            .addCase(logoutClient.rejected, (state, action) => {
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
            .addCase(verifyEmailClient.pending, (state) => { state.loading = true; })
            .addCase(verifyEmailClient.fulfilled, (state) => { state.loading = false; })
            .addCase(verifyEmailClient.rejected, (state, action) => {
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

    },
});


export default authSlice.reducer;