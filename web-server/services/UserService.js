// ============================================================
// USER SERVICE - SKELETON
// ============================================================
// TODO: Yuval - Implement in-memory user storage
// ============================================================

const { v4: uuidv4 } = require('uuid');

let users = [];

exports.getUserById = (id) => {
    // TODO: Implement
    return null;
};

exports.getUserByUsername = (username) => {
    // TODO: Implement
    return null;
};

exports.createUser = (data) => {
    // TODO: Implement
    return null;
};

exports.isUsernameTaken = (username) => {
    // TODO: Implement
    return false;
};

exports.resetStorage = () => {
    users = [];
};
