import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const fetchVendorReservations = createAsyncThunk(
  'randevu/fetchVendorReservations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${backendUrl}/api/reservations/vendor`,
        { withCredentials: true }
      );

      // Backend'den gelen veri direkt dizi ise response.data döndür
      // Eğer backend { success: true, reservations: [...] } dönüyorsa response.data.reservations kalmalı
      return response.data; 
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const randevuSlice = createSlice({
  name: 'randevu',
  initialState: {
    items: [],
    loading: false,
    error: null
  },
  reducers: {
    setRandevular: (state, action) => {
      state.items = action.payload;
    },
    durumGuncelle: (state, action) => {
      const { id, yeniDurum } = action.payload;
      const index = state.items.findIndex((item) => item._id === id);
      if (index !== -1) {
        state.items[index].status = yeniDurum;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
      })
      .addCase(fetchVendorReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Randevular alınamadı';
      });
  }
});

export const { setRandevular, durumGuncelle } = randevuSlice.actions;
export default randevuSlice.reducer;