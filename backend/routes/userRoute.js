import express from 'express'
import authClient from '../middleware/clientAuth.js'; // Müşteri için
import userAuth from '../middleware/userAuth.js';     // Satıcı için
import { getClientData, updateClientData, getVendorData } from '../controllers/userController.js'; 

const userRouter = express.Router();

// --- CLIENT ---
userRouter.get('/client/data', authClient, getClientData);
userRouter.post('/client/update', authClient, updateClientData);

// --- VENDOR ---

userRouter.get('/vendor/get-vendor', userAuth, getVendorData);

export default userRouter;