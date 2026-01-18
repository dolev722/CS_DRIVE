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
            // signal we're done writing (but keep reading)
            // this tells C++ server we've sent all data
            client.end();
        });

        client.on('data', (data) => {
            response += data.toString('utf8');
            // c++ server sends newline to signal end of response
            // but we need to collect all data chunks first
        });

        client.on('end', () => {
            if (!settled) {
                settled = true;
                resolve(response.trim());
            }
        });
        
        client.on('close', () => {
            if (!settled) {
                settled = true;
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
            if (!settled) {
                client.destroy();
                reject(new Error('C++ Server Timeout'));
            }
        });
    });
};


exports.postFile = async (filename, content) => {
    // Encode content to base64 to preserve newlines and special characters
    const encodedContent = Buffer.from(content || '').toString('base64');
    return await exports.sendCommand(`POST ${filename} ${encodedContent}`);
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
