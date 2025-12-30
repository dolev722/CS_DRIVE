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
            client.destroy();
            resolve(response.trim()); // send the response
        });
        client.on('error', (err) => {
            client.destroy(); // close the connection
            reject(err);
        });
    });
};

exports.postFile = async (filename, content) => {
    return await exports.sendCommand(`POST ${filename} ${content}`);
};

exports.getFile = async (filename) => {
    return await exports.sendCommand(`GET ${filename}`);
};

exports.deleteFile = async (filename) => {
    return await exports.sendCommand(`DELETE ${filename}`);
};

exports.searchFile = async (text) => {
    return await exports.sendCommand(`SEARCH ${text}`);
};
