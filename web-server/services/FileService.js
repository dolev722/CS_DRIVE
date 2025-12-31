const tcpClient = require('./TCPClient');
const { v4: uuidv4 } = require('uuid');

let files = [];

exports.getAllFiles = (parentId = null) => {
    // If parentId is provided, filter files by that parent.
    // If no parentId is provided (null), return files from the root directory.
    return files.filter(file => file.parentId === parentId);
};

// return detais on the object of this ID, and if itws file - also his context
exports.getFileById = async (id) => {
    const fileMetadata = files.find(f => f.id === id);
    
    if (!fileMetadata) {
        return null;
    }

    if (fileMetadata.type === 'file') {
        try {
            // Using fileMetadata.name because the C++ server stores files by their original name
            const content = await tcpClient.getFile(fileMetadata.name);            
            
            return { ...fileMetadata, content };
        } catch (error) {
            console.error("Error fetching file content from C++:", error);
            throw new Error("Could not retrieve file content");
        }
    }

    return fileMetadata;
};

exports.createFile = async (data) => {
    if (!data || !data.name || data.name.trim() === "") {
        throw new Error("Name is required"); 
    }
    const id = uuidv4(); 
    const newFile = { // create object
        id: id,
        name: data.name,
        type: data.type || 'file',
        parentId: data.parentId || null,
        ownerId: data.ownerId,
        createdAt: new Date()
    };
    if (newFile.type === 'file') {
        try {
            const response = await tcpClient.postFile(data.name, data.content || ""); 
            if (response.includes("404 Not Found")) {
                throw new Error("404 Not Found");
            }
        } catch (error) {
            console.error("C++ Error:", error.message);
            throw error; 
        }
    }
    files.push(newFile);
    return newFile;
};

exports.updateFile = async (id, data) => {
    const file = files.find(f => f.id === id);
    if (!file) {
        return null;
    }

    if (data.name && data.name !== file.name) {
        if (file.type === 'file') {
            try {
                const content = await tcpClient.getFile(file.name);
                await tcpClient.postFile(data.name, content);
                await tcpClient.deleteFile(file.name);
            } catch (error) {
                console.error("Failed to update file name in C++ storage:", error);
                throw new Error("Storage update failed");
            }
        }
        file.name = data.name;
    }

    if (data.parentId !== undefined) {
        file.parentId = data.parentId;
    }

    return file;
};

exports.deleteFile = async (id) => {
    const index = files.findIndex(f => f.id === id);
    if (index === -1) return false;

    const file = files[index];

    if (file.type === 'file') {
        try {
            const response = await tcpClient.deleteFile(file.name); 
            if (response && response.includes("404 Not Found")) {
                throw new Error("File not found on physical storage");
            }
        } catch (error) {
            console.error("Failed to delete from C++ server:", error);
            throw new Error("Could not delete file from storage");
        }
    } else if (file.type === 'folder') {
        const children = files.filter(f => f.parentId === id);
        for (const child of children) {
            await exports.deleteFile(child.id);
        }
    }

    files.splice(index, 1);
    return true;
};

exports.searchFiles = async (query) => {
    try {
        const rawResponse = await tcpClient.searchFile(query); 
        
        // remove the "200 Ok" header and extra newlines
        const cleanContent = rawResponse.replace("200 Ok", "").trim();        
        if (!cleanContent) return [];
        const matchedNames = cleanContent.split(/\s+/); 
        return files.filter(file => matchedNames.includes(file.name));
    } catch (error) {
        console.error("Search failed:", error);
        return files.filter(file => 
            file.name.toLowerCase().includes(query.toLowerCase())
        );
    }
};

exports.resetStorage = () => {
    files = [];
};
