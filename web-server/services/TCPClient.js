// ============================================================
// TCP CLIENT - SKELETON
// ============================================================
// TODO: Dolev - Implement connection to C++ server
// ============================================================

const net = require('net');

const CPP_SERVER_HOST = process.env.CPP_HOST || 'localhost';
const CPP_SERVER_PORT = process.env.CPP_PORT || 8080;

exports.sendCommand = (command) => {
    // TODO: Implement TCP connection
    return Promise.reject(new Error('Not implemented'));
};

exports.postFile = (filename, content) => {
    // TODO: Implement
    return Promise.reject(new Error('Not implemented'));
};

exports.getFile = (filename) => {
    // TODO: Implement
    return Promise.reject(new Error('Not implemented'));
};

exports.deleteFile = (filename) => {
    // TODO: Implement
    return Promise.reject(new Error('Not implemented'));
};

exports.searchFiles = (query) => {
    // TODO: Implement
    return Promise.reject(new Error('Not implemented'));
};
