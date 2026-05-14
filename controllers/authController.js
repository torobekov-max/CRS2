const jwt = require('jsonwebtoken');
const { otpStorage, users } = require('../utils/otpStore');

exports.sendOTP = (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    otpStorage[email] = { code: otp, expires: Date.now() + 5 * 60 * 1000 };

    console.log(`--- [MAIL] Код для ${email}: ${otp} ---`);
    res.json({ message: "OTP sent (check console)" });
};

exports.verifyOTP = (req, res) => {
    const { email, code } = req.body;
    const stored = otpStorage[email];

    if (!stored || stored.code !== code || Date.now() > stored.expires) {
        return res.status(400).json({ message: "Invalid or expired code" });
    }

    users[email] = { email, isActivated: true };
    delete otpStorage[email];

    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: "Activated", token, user: users[email] });
};