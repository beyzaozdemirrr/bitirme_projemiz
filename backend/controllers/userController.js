import clientModel from '../models/clientModel.js'

import vendorModel from '../models/vendorModel.js'; // Vendor modelinin adından emin ol

export const getVendorData = async (req, res) => {
    try {
        // userAuth middleware'inden gelen vendorId'yi kullanıyoruz
        const vendorId = req.vendorId; 
        const vendor = await vendorModel.findById(vendorId);

        if (!vendor) {
            return res.json({ success: false, message: "Satıcı bulunamadı" });
        }

        res.json({
            success: true,
            user: {
                id: vendor._id,
                name: vendor.name,
                email: vendor.email,
                isAccountVerified: vendor.isAccountVerified,
            }
        });

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}
export const getClientData = async (req, res) => {
    try {
        const clientId = req.clientId
        const client = await clientModel.findById(clientId)

        if (!client) {
            return res.json({ success: false, message: "Müşteri bulunamadı" })
        }

        res.json({
            success: true,
            clientData: {
                id: client._id,
                name: client.name,
                email: client.email,
                isAccountVerified: client.isAccountVerified,
                
                
            }
        });

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}
export const updateClientData = async (req, res) => {
    try {
        const clientId = req.clientId
        const { name } = req.body

        if (!name) {
            return res.json({ success: false, message: "İsim alanı boş bırakılamaz" })
        }

        await clientModel.findByIdAndUpdate(clientId, { name })

        res.json({ success: true, message: "Profil güncellendi" })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}