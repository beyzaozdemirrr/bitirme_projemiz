import express from "express";
import {
    getSlots,
    createReservation,
    getVendorReservations,
    getClientReservations,
} from "../controllers/reservationController.js";
import vendorAuth from "../middleware/vendorAuth.js";
import clientAuth from "../middleware/clientAuth.js";

const reservationRouter = express.Router();

// slotlar
reservationRouter.get("/slots", getSlots);

// rezervasyon oluştur
reservationRouter.post("/", createReservation);

// client kendi rezervasyonlarını görsün
reservationRouter.get("/client", clientAuth, getClientReservations);

// vendor kendi rezervasyonlarını görsün
reservationRouter.get("/vendor", vendorAuth, getVendorReservations);

export default reservationRouter;