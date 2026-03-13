import reservationModel from "../models/reservationModel.js";
import shopModel from "../models/shopModel.js";
import clientModel from "../models/clientModel.js";

// 09:00–17:00 (1 saat)
const buildDefaultSlots = () => {
    const slots = [];
    for (let h = 9; h <= 17; h++) {
        slots.push(String(h).padStart(2, "0") + ":00");
    }
    return slots;
};

// Lokal YYYY-MM-DD (UTC kayması yok)
const toLocalYMD = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
};

export const getSlots = async (req, res) => {
    try {
        const { employeeId, date } = req.query;

        if (!employeeId || !date) {
            return res.status(400).json({ message: "employeeId ve date zorunlu" });
        }

        const reservations = await reservationModel.find({
            employeeId,
            date,
            status: "active",
        }).select("time -_id");

        const bookedTimes = new Set(reservations.map((r) => r.time));

        const allTimes = buildDefaultSlots();
        const now = new Date();
        const todayStr = toLocalYMD(now);

        const slots = allTimes.map((time) => {
            let available = !bookedTimes.has(time);

            if (date === todayStr) {
                const [h, m] = time.split(":").map(Number);
                const slotDate = new Date(now);
                slotDate.setHours(h, m, 0, 0);

                if (slotDate.getTime() <= now.getTime()) {
                    available = false;
                }
            }

            return { time, available };
        });

        return res.json(slots);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

export const createReservation = async (req, res) => {
    console.log("CREATE RES BODY:", req.body);

    try {
        const { shop, employeeId, serviceId, client, date, time } = req.body;

        if (!shop || !employeeId || !serviceId || !client || !date || !time) {
            return res.status(400).json({ message: "Eksik alan var" });
        }

        const foundShop = await shopModel.findById(shop);
        if (!foundShop) {
            return res.status(404).json({ message: "Mağaza bulunamadı" });
        }

        const foundClient = await clientModel.findById(client);
        if (!foundClient) {
            return res.status(404).json({ message: "Müşteri bulunamadı" });
        }

        const foundEmployee = foundShop.employees.find(
            (emp) => emp._id.toString() === employeeId
        );
        if (!foundEmployee) {
            return res.status(404).json({ message: "Çalışan bulunamadı" });
        }

        const foundService = foundShop.services.find(
            (srv) => srv._id.toString() === serviceId
        );
        if (!foundService) {
            return res.status(404).json({ message: "Hizmet bulunamadı" });
        }

        const existingReservation = await reservationModel.findOne({
            employeeId,
            date,
            time,
            status: "active",
        });

        if (existingReservation) {
            return res.status(400).json({ message: "Bu saat dolu" });
        }

        const created = await reservationModel.create({
            shop: foundShop._id,
            vendorId: foundShop.vendorId,
            client: foundClient._id,

            employeeId: foundEmployee._id,
            serviceId: foundService._id,

            shopName: foundShop.name,
            employeeName: foundEmployee.name,
            serviceName: foundService.name,
            clientName: foundClient.name,

            date,
            time,
            status: "active",
        });

        return res.status(201).json(created);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

export const getVendorReservations = async (req, res) => {
    try {
        const vendorId = req.vendorId;

        const reservations = await reservationModel
            .find({ vendorId })
            .sort({ createdAt: -1 });

        return res.status(200).json(reservations);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

export const getClientReservations = async (req, res) => {
    try {
        const clientId = req.clientId;

        const reservations = await reservationModel
            .find({ client: clientId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            reservations,
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};