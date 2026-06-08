const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

transporter.verify().then(() => console.log(' Email ready')).catch(err => console.error(' Email error:', err.message));

const BRAND = {
    primary: '#7C3AED', secondary: '#3B82F6', dark: '#0A0A0A', textLight: '#6B7280',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #3B82F6 100%)',
};

const emailWrapper = (content) => `
<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background-color:${BRAND.dark};font-family:'Inter',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;padding:20px;">
<tr><td style="padding:30px 0;text-align:center;"><h1 style="margin:0;font-size:32px;font-weight:800;background:${BRAND.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">TICKETA</h1>
<p style="margin:5px 0 0;color:${BRAND.textLight};font-size:13px;letter-spacing:3px;text-transform:uppercase;">Premium Events</p></td></tr>
<tr><td style="background:#111;border-radius:20px;padding:40px 30px;border:1px solid #222;">${content}</td></tr>
<tr><td style="padding:30px 20px;text-align:center;color:#444;font-size:11px;">&copy; ${new Date().getFullYear()} Ticketa. All rights reserved.<br>This is an automated message.</td></tr>
</table></body></html>`;

const sendBookingEmail = async (userEmail, userName, eventTitle, eventDetails = {}) => {
    try {
        const content = `<div style="text-align:center;margin-bottom:30px;"><div style="display:inline-block;width:64px;height:64px;background:${BRAND.gradient};border-radius:50%;margin-bottom:20px;line-height:64px;"><span style="font-size:32px;">🎉</span></div>
        <h2 style="margin:0 0 10px;color:#fff;font-size:24px;font-weight:700;">Booking Confirmed!</h2><p style="margin:0;color:${BRAND.textLight};font-size:15px;">Hey <strong style="color:#fff;">${userName}</strong>, your spot is secured!</p></div>
        <div style="background:#1A1A1A;border-radius:14px;padding:24px;margin-bottom:24px;border:1px solid #2A2A2A;"><div style="display:inline-block;background:${BRAND.gradient};color:#fff;font-size:11px;font-weight:600;padding:4px 12px;border-radius:20px;letter-spacing:1px;text-transform:uppercase;margin-bottom:12px;">Confirmed</div>
        <h3 style="margin:0 0 8px;color:#fff;font-size:20px;font-weight:600;">${eventTitle}</h3>${eventDetails.date?`<p style="margin:0 0 6px;color:${BRAND.textLight};font-size:14px;">📅 ${eventDetails.date}</p>`:''}${eventDetails.location?`<p style="margin:0 0 6px;color:${BRAND.textLight};font-size:14px;">📍 ${eventDetails.location}</p>`:''}${eventDetails.seats?`<p style="margin:0;color:${BRAND.textLight};font-size:14px;">🎫 ${eventDetails.seats} seat${eventDetails.seats>1?'s':''}</p>`:''}</div>
        <p style="margin:0;color:#555;font-size:13px;text-align:center;">Thank you for choosing <strong style="color:#7C3AED;">Ticketa</strong>! 🚀</p>`;
        
        await transporter.sendMail({ from: `"Ticketa" <${process.env.EMAIL_USER}>`, to: userEmail, subject: `🎫 Booking Confirmed: ${eventTitle}`, html: emailWrapper(content) });
        console.log(' Confirmation email sent to', userEmail);
        return true;
    } catch (error) { console.error(' Booking email error:', error.message); return false; }
};

const sendOTPEmail = async (userEmail, otp, type = 'account_verification') => {
    try {
        const title = type === 'account_verification' ? 'Verify Your Account' : 'Verify Your Booking';
        const content = `<div style="text-align:center;margin-bottom:30px;"><div style="display:inline-block;width:56px;height:56px;background:${BRAND.gradient};border-radius:16px;margin-bottom:20px;line-height:56px;"><span style="font-size:24px;">🔐</span></div>
        <h2 style="margin:0 0 10px;color:#fff;font-size:22px;">${title}</h2><p style="margin:0;color:${BRAND.textLight};font-size:14px;">Use the code below to verify.</p></div>
        <div style="text-align:center;margin-bottom:30px;"><div style="display:inline-block;background:#1A1A1A;border:1px solid #2A2A2A;border-radius:16px;padding:20px 30px;">
        <p style="margin:0 0 8px;color:${BRAND.textLight};font-size:11px;letter-spacing:2px;text-transform:uppercase;">Verification Code</p>
        <div style="font-size:36px;font-weight:800;letter-spacing:12px;color:#fff;background:${BRAND.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;padding-left:12px;">${otp}</div></div></div>
        <p style="margin:0;color:#444;font-size:12px;text-align:center;">Code expires in 5 minutes. Never share this code.</p>`;
        
        await transporter.sendMail({ from: `"Ticketa Security" <${process.env.EMAIL_USER}>`, to: userEmail, subject: `${otp} is your verification code`, html: emailWrapper(content) });
        console.log(' OTP sent to', userEmail);
        return true;
    } catch (error) { console.error(' OTP email error:', error.message); return false; }
};

const sendCancellationEmail = async (userEmail, userName, eventTitle) => {
    try {
        console.log(' sendCancellationEmail called:', { userEmail, userName, eventTitle });
        const content = `<div style="text-align:center;margin-bottom:30px;"><div style="display:inline-block;width:64px;height:64px;background:#1A1A1A;border:2px solid #333;border-radius:50%;margin-bottom:20px;line-height:64px;"><span style="font-size:28px;">😔</span></div>
        <h2 style="margin:0 0 10px;color:#fff;font-size:22px;">Booking Cancelled</h2><p style="margin:0;color:#9CA3AF;font-size:15px;">Hey <strong style="color:#fff;">${userName||'there'}</strong>, your booking for <strong style="color:#EF4444;">${eventTitle}</strong> has been cancelled.</p></div>
        <p style="margin:0;color:#6B7280;font-size:13px;text-align:center;">Refunds will be processed within 5-7 business days.</p>`;
        
        const info = await transporter.sendMail({ from: `"Ticketa" <${process.env.EMAIL_USER}>`, to: userEmail, subject: ` Booking Cancelled: ${eventTitle}`, html: emailWrapper(content) });
        console.log(' Cancellation email sent to', userEmail, 'ID:', info.messageId);
        return true;
    } catch (error) { console.error(' Cancellation email error:', error.message); return false; }
};

module.exports = { sendBookingEmail, sendOTPEmail, sendCancellationEmail };