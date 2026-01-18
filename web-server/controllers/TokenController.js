// token controller - yuval (taking over from omri)
// handles user login with JWT

const jwt = require('jsonwebtoken');
const UserService = require('../services/UserService');

// jwt secret from env or fallback for development
const JWT_SECRET = process.env.JWT_SECRET || 'cs-drive-dev-secret';

// POST /api/tokens - login
// returns JWT token on success
exports.login = (req, res) => {
    const { email, password } = req.body;
    
    // validate required fields
    if (!email) {
        return res.status(400).json({ error: 'email is required' });
    }
    if (!password) {
        return res.status(400).json({ error: 'password is required' });
    }
    
    // find user by email
    const user = UserService.getUserByEmail(email);
    if (!user) {
        return res.status(404).json({ error: 'user not found' });
    }
    
    // check password
    if (user.password !== password) {
        return res.status(401).json({ error: 'invalid credentials' });
    }
    
    // generate JWT with user info (never include password)
    const payload = {
        id: user.id,
        email: user.email,
        name: user.name
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
    
    // return the token and user data (without password)
    res.status(200).json({ 
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            picture: user.picture
        }
    });
};
