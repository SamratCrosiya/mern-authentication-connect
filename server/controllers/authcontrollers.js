const bcrypt = require('bcryptjs');
const User = require('../models/user');
const jwt = require('jsonwebtoken');



module.exports.register = async function(req, res) {
const { username, email, password } = req.body;

try {
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' })
    }
    let user = await User.findOne({ email});
    if (user) {
        return res.status(400).json({ message: 'User already exists with this email' })
    }
    const salt = await bcrypt.genSalt(10); 
    const hashedPassword = await bcrypt.hash(password, salt);
    user = await User.create({ 
        username,
        email,
        password: hashedPassword    
    });
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
       res.cookie('token', token,
         { httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            // sameSite: 'strict',
            maxAge: 3600000
          });
            return res.status(201).json({ 
    
            message: 'User registered successfully'
         });
 
    } catch (error) {
        return res.status(500).json({message: 'Something went wrong. Internal server error', error: error.message });
    }};


module.exports.login = async function(req, res) {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        };  
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 3600000
        });
        return res.status(200).json({ message: 'Login successful', user });

    } catch (error) {
        return res.status(500).json({message: 'Something went wrong. Internal server error', error: error.message });
    }};


    module.exports.logout = function(req, res) {
        res.clearCookie('token','',{ 
            httpOnly: true,
           expires : new Date(0)

        });
        return res.status(200).json({ message: 'Logout successful' });
    };

    
    module.exports.profile = async function(req, res) {
        try {
            res.status(200).json({ user: req.user });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching profile', error: error.message });
        }
    }