// user service - yuval
// in-memory user storage

const { v4: uuidv4 } = require('uuid');

let users = [];

// basic email format check
const validateEmail = (email) => {
    const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return pattern.test(email);
};

exports.getUserById = (id) => {
    return users.find(u => u.id === id) || null;
};

// case insensitive lookup
exports.getUserByEmail = (email) => {
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
};

// normalizes email (trim + lowercase) before storing
exports.createUser = (data) => {
    const user = {
        id: uuidv4(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        name: data.name || null,
        picture: data.picture || null
    };
    users.push(user);
    return user;
};

// case insensitive check
exports.isEmailTaken = (email) => {
    return users.some(u => u.email.toLowerCase() === email.toLowerCase());
};

exports.updateUser = (id, data) => {
    const user = users.find(u => u.id === id);
    if (!user) return null;
    
    if (data.name !== undefined) user.name = data.name;
    if (data.picture !== undefined) user.picture = data.picture;
    if (data.email !== undefined) user.email = data.email.trim().toLowerCase();
    if (data.password !== undefined) user.password = data.password;
    
    return user;
};

exports.isValidEmail = validateEmail;
