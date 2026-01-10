// token controller - yuval (taking over from omri)
// handles user login

const UserService = require('../services/UserService');

// POST /api/tokens - login
// returns user id on success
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
    
    // return only user id (never return password)
    res.status(200).json({ id: user.id });
};
