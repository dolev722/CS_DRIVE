const net = require('net');

if (!process.env.CPP_HOST || !process.env.CPP_PORT) {
    throw new Error("CPP_HOST and CPP_PORT environment variables are required");
}

const HOST = process.env.CPP_HOST;
const PORT = Number(process.env.CPP_PORT);

exports.sendCommand = (command, retries = 5) => {
    return new Promise((resolve, reject) => {
        const client = net.createConnection({ host: HOST, port: PORT });

        let response = '';
        let settled = false;

        client.on('connect', () => {
            client.write(command.trim() + '\n');
        });

        client.on('data', (data) => {
            response += data.toString();
            if (response.includes('\n')) {
                settled = true;
                client.end();
                resolve(response.trim());
            }
        });

        client.on('error', (err) => {
            client.destroy();
            if (retries > 0) {
                setTimeout(() => {
                    exports.sendCommand(command, retries - 1)
                        .then(resolve)
                        .catch(reject);
                }, 300);
            } else {
                reject(err);
            }
        });

        client.setTimeout(3000, () => {
            client.destroy();
            reject(new Error('C++ Server Timeout'));
        });
    });
};


exports.postFile = async (filename, content) => {
    return await exports.sendCommand(`POST ${filename} ${content}`);
};

exports.getFile = async (filename) => {
    const response = await exports.sendCommand(`GET ${filename}`);
    // Strip "200 Ok" header and return just the content
    return response.replace(/^200 Ok[\r\n]+/i, '').trim();
};

exports.deleteFile = async (filename) => {
    return await exports.sendCommand(`DELETE ${filename}`);
};

exports.searchFile = async (text) => {
    return await exports.sendCommand(`SEARCH ${text}`);
};