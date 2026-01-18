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

// PATCH /api/users/:id - update user profile
// can update name, picture, email (password update not implemented for security)
exports.updateUser = (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    // Check if user exists
    const existingUser = UserService.getUserById(id);
    if (!existingUser) {
        return res.status(404).json({ error: 'user not found' });
    }
    
    // Update the user
    const updatedUser = UserService.updateUser(id, updates);
    
    if (!updatedUser) {
        return res.status(500).json({ error: 'failed to update user' });
    }
    
    // Return updated user without password
    const { password, ...safeUser } = updatedUser;
    res.json(safeUser);
};
