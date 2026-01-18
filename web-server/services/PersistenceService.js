// Persistence Service
// Handles reading/writing data to JSON files for persistent storage across container restarts

const fs = require('fs');
const path = require('path');

// Directory for storing persistent data
const DATA_DIR = process.env.DATA_DIR || '/app/data';

// Ensure data directory exists
const ensureDataDir = () => {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
};

// Read data from a JSON file
const readData = (filename) => {
    ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
    }
    
    return null;
};

// Write data to a JSON file
const writeData = (filename, data) => {
    ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`Error writing ${filename}:`, error);
        return false;
    }
};

// Load users from persistent storage
const loadUsers = () => {
    return readData('users.json') || [];
};

// Save users to persistent storage
const saveUsers = (users) => {
    return writeData('users.json', users);
};

// Load files from persistent storage
const loadFiles = () => {
    return readData('files.json') || [];
};

// Save files to persistent storage
const saveFiles = (files) => {
    return writeData('files.json', files);
};

// Load permissions from persistent storage
const loadPermissions = () => {
    return readData('permissions.json') || [];
};

// Save permissions to persistent storage
const savePermissions = (permissions) => {
    return writeData('permissions.json', permissions);
};

module.exports = {
    loadUsers,
    saveUsers,
    loadFiles,
    saveFiles,
    loadPermissions,
    savePermissions
};
