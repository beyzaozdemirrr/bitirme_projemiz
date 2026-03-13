import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const backendUrl = import.meta.env.VITE_BACKEND_URL;

/* FETCH CLIENT DATA */
export const fetchClientData = createAsyncThunk(
    "user/fetchClientData",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${backendUrl}/api/user/client/data`,
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

/* PROFIL GÜNCELLEME */
export const updateClientProfile = createAsyncThunk(
    "user/updateClientProfile",
    async (name, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${backendUrl}/api/user/client/update`,
                { name },
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const clientSlice = createSlice({
    name: "client",
    initialState: {
        user: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchClientData.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchClientData.fulfilled, (state, action) => {
                state.loading = false;

                // clientSlice içindeki fetchClientData.fulfilled kısmı:
if (action.payload.success) {
    // Backend'den isAccountVerified bilgisini de al
    const { _id, id, name, email, isAccountVerified } = action.payload.clientData;

    state.user = {
        id: _id || id,
        name,
        email,
        isAccountVerified, // Bunu buraya ekle ki Navbar görebilsin!
    };
}
            })
            .addCase(fetchClientData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default clientSlice.reducer;