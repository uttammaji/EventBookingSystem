const User = require("../models/User");
const OTP = require("../models/OTP");
const { sendOTPEmail } = require("../utils/email");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "10d" });
};

exports.registerUser = async (req, res) => {
    try {
        const { name, email, password, role, adminSecret } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "All fields required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        let finalRole = "user";

        // if (role === "admin") {
        //     if (adminSecret !== process.env.ADMIN_SECRET) {
        //         return res.status(403).json({ success: false, message: "Invalid admin secret" });
        //     }
        //     finalRole = "admin";
        // }

        const user = await User.create({
            name, email, password: hashedPassword, role: finalRole, isVerified: false
        });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await OTP.deleteMany({ email });
        await OTP.create({ email, otp, action: "account_verification", expiresAt: new Date(Date.now() + 5 * 60 * 1000) });

        try {
            await sendOTPEmail(email, otp);
        } catch (err) {
            console.log("Email failed:", err.message);
        }

        return res.status(201).json({ success: true, message: "OTP sent to email", email: user.email });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid credentials" });
        }

        if (user.role === "user" && !user.isVerified) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.deleteMany({ email });
            await OTP.create({ email, otp, action: "account_verification", expiresAt: new Date(Date.now() + 5 * 60 * 1000) });
            await sendOTPEmail(email, otp);
            return res.status(403).json({ success: false, message: "Verify your account. OTP sent." });
        }

        return res.status(200).json({
            success: true,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role) }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) return res.status(400).json({ success: false, message: "Invalid OTP" });
        if (otpRecord.expiresAt < new Date()) return res.status(400).json({ success: false, message: "OTP expired" });

        const user = await User.findOneAndUpdate({ email }, { isVerified: true }, { returnDocument: "after" });
        await OTP.deleteMany({ email });

        return res.status(200).json({
            success: true,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role) }
        });
    } catch (error) {
        console.error("OTP error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};