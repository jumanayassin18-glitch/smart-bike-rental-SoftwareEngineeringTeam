
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// REGISTER A NEW RIDER
const register = async (req, res) => {
    try {
        const {
            full_name,
            email,
            phone,
            password,
            date_of_birth
        } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await pool.query(
            'SELECT user_id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: 'Email is already registered.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role, date_of_birth)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING user_id, full_name, email, phone, role,
                      contact_verified, eligible, created_at`,
            [
                full_name.trim(),
                normalizedEmail,
                phone || null,
                passwordHash,
                'rider',
                date_of_birth || null
            ]
        );

        return res.status(201).json({
            message: 'Registration successful!',
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Registration error:', error.message);

        return res.status(500).json({
            message: 'Registration failed.'
        });
    }
};


// LOGIN AN EXISTING USER
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }
console.log('JWT diagnostic:', {
    loaded: Boolean(process.env.JWT_SECRET),
    length: process.env.JWT_SECRET?.length,
    isPlaceholder: [
        'your_long_random_secret',
        'change_this_to_a_long_random_secret'
    ].includes(process.env.JWT_SECRET)
});
        if (!process.env.JWT_SECRET ||
            process.env.JWT_SECRET === 'your_long_random_secret' ||
            process.env.JWT_SECRET === 'change_this_to_a_long_random_secret') {
            return res.status(500).json({
                message: 'Authentication configuration is incomplete.'
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            message: 'Login successful!',
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            message: 'Login failed.'
        });
    }
};

module.exports = {
    register,
    login
};
