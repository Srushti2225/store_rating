const pool = require("../config/db");
const bcrypt = require("bcrypt");

const registerUser = async (req, res) => {
    const { name, email, address, password } = req.body;

    if (!name || !email || !address || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (name.length < 20 || name.length > 60) {
    return res.status(400).json({
        message: "Name must be between 20 and 60 characters"
    });
}

    if (address.length > 400) {
    return res.status(400).json({
        message: "Address cannot exceed 400 characters"
    });
}

    if (password.length < 8 || password.length > 16) {
    return res.status(400).json({
        message: "Password must be between 8 and 16 characters"
    });
}

    if (!/[A-Z]/.test(password)) {
    return res.status(400).json({
        message: "Password must contain at least one uppercase letter"
    });
}

    if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]/'+=`~;]/.test(password)) {
    return res.status(400).json({
        message: "Password must contain at least one special character"
    });
}

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
    return res.status(400).json({
        message: "Please enter a valid email address"
    });
}

    try {
        const [existingUser] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, address, "USER"]
        );

        return res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    registerUser
};