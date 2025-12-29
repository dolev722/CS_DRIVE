// ============================================================
// FILE SERVICE - SKELETON
// ============================================================
// TODO: Dolev - Implement in-memory file storage
// ============================================================

const { v4: uuidv4 } = require('uuid');

let files = [];

exports.getAllFiles = () => {
    // TODO: Implement
    return [];
};

exports.getFileById = (id) => {
    // TODO: Implement
    return null;
};

exports.createFile = (data) => {
    // TODO: Implement
    return null;
};

exports.updateFile = (id, data) => {
    // TODO: Implement
    return null;
};

exports.deleteFile = (id) => {
    // TODO: Implement
    return false;
};

exports.searchFiles = (query) => {
    // TODO: Implement
    return [];
};

exports.resetStorage = () => {
    files = [];
};
