import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // 587 portu için burası false olmalı, 465 kullansaydın true yapardık
    auth: {
        user: process.env.SMTP_USER, 
        pass: process.env.SMTP_PASS, 
    },
    // Bazı yerel ağlarda TLS hatası almamak için şu kısmı eklemek hayat kurtarır:
    tls: {
        rejectUnauthorized: false
    }
});

export default transporter;