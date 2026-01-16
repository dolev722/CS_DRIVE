// user controller - yuval
// handles user registration and profile

const UserService = require('../services/UserService');

// POST /api/users - register new user
// returns 201 with location header on success
exports.createUser = (req, res) => {
    const { email, password, name, picture } = req.body;
    
    // check required fields
    if (!email || email.trim() === '') {
        return res.status(400).json({ error: 'email is required' });
    }
    if (!password || password.trim() === '') {
        return res.status(400).json({ error: 'password is required' });
    }
    
    // validate email format
    if (!UserService.isValidEmail(email)) {
        return res.status(400).json({ error: 'invalid email format' });
    }
    
    // check duplicate
    if (UserService.isEmailTaken(email)) {
        return res.status(400).json({ error: 'email already taken' });
    }
    
    const user = UserService.createUser({ email, password, name, picture });
    
    // 201 with location header, no body (like file creation)
    res.status(201).location(`/api/users/${user.id}`).send();
};

// GET /api/users?email=xxx - find user by email
// never returns password
exports.getUserByEmail = (req, res) => {
    const email = req.query.email;
    
    if (!email) {
        return res.status(400).json({ error: 'email query parameter required' });
    }
    
    const user = UserService.getUserByEmail(email);
    
    if (!user) {
        return res.status(404).json({ error: 'user not found' });
    }
    
    // strip password before sending
    const { password, ...safeUser } = user;
    res.json(safeUser);
};

// GET /api/users/:id - get user profile
// never returns password
exports.getUser = (req, res) => {
    const user = UserService.getUserById(req.params.id);
    
    if (!user) {
        return res.status(404).json({ error: 'user not found' });
    }
    
    // strip password before sending
    const { password, ...safeUser } = user;
    res.json(safeUser);
};
