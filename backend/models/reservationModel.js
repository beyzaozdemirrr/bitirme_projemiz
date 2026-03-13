import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "shop",
            required: true,
        },

        vendorId: {
            type: String,
            required: true,
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "client",
            required: true,
        },

        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },

        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },

        shopName: {
            type: String,
            required: true,
            trim: true,
        },

        employeeName: {
            type: String,
            required: true,
            trim: true,
        },

        serviceName: {
            type: String,
            required: true,
            trim: true,
        },

        clientName: {
            type: String,
            required: true,
            trim: true,
        },

        date: {
            type: String,
            required: true,
        },

        time: {
            type: String,
            required: true,
        },

        status: {
            type: String,
            enum: ["active", "completed", "cancelled"],
            default: "active",
        },
    },
    { timestamps: true }
);

const reservationModel =
    mongoose.models.reservation ||
    mongoose.model("reservation", reservationSchema);

export default reservationModel;