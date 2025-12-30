// ============================================================
// TCP CLIENT - SKELETON
// ============================================================
// TODO: Dolev - Implement connection to C++ server
// ============================================================

const net = require('net');

const CPP_SERVER_HOST = process.env.CPP_HOST || 'localhost';
const CPP_SERVER_PORT = process.env.CPP_PORT || 8080;

exports.sendCommand = (command) => {
    return new Promise((resolve, reject) => {
        const client = net.createConnection({ // waiting to the connectio
            host: CPP_SERVER_HOST, //run directly, find connection
            port: CPP_SERVER_PORT 
        }, () => { // run after there is conection with cpp server
            client.write(command.trim() + '\n');
        }); // run after the cpp server send response
        let response = ''; // response from cpp
        client.on('data', (data) => { // waitiong for updates, and add to response any data from cpp
            response += data.toString();
        });
        client.on('end', () => { //when the server close the socket
            resolve(response.trim()); // send the response
        });
        client.on('error', (err) => {
            client.destroy(); // close the connection
            reject(err);
        });
    });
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
