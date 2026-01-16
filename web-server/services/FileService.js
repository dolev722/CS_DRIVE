const tcpClient = require('./TCPClient');
const { v4: uuidv4 } = require('uuid');
const StorageNameMapper = require('./StorageNameMapper');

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
            // use storage name (sanitized) for c++ operations
            const storageName = StorageNameMapper.getStorageName(fileMetadata);
            const content = await tcpClient.getFile(storageName);            
            
            return { ...fileMetadata, content };
        } catch (error) {
            console.error("Error fetching file content from C++:", error);
            throw new Error("Could not retrieve file content");
        }
    }

    return fileMetadata;
};

// helper to check if file name exists in same folder
function fileNameExistsInFolder(name, parentId, ownerId) {
    return files.some(f => 
        f.name === name && 
        f.parentId === parentId && 
        f.ownerId === ownerId
    );
}

// helper to generate unique name like "file (1).txt", "file (2).txt"
function getUniqueName(baseName, parentId, ownerId) {
    if (!fileNameExistsInFolder(baseName, parentId, ownerId)) {
        return baseName;
    }
    
    // split name and extension
    const lastDotIndex = baseName.lastIndexOf('.');
    const hasExtension = lastDotIndex > 0;
    const nameWithoutExt = hasExtension ? baseName.substring(0, lastDotIndex) : baseName;
    const extension = hasExtension ? baseName.substring(lastDotIndex) : '';
    
    // try (1), (2), (3) etc until we find available name
    let counter = 1;
    let newName;
    do {
        newName = `${nameWithoutExt} (${counter})${extension}`;
        counter++;
    } while (fileNameExistsInFolder(newName, parentId, ownerId));
    
    return newName;
}

exports.createFile = async (data) => {
    if (!data || !data.name || data.name.trim() === "") {
        throw new Error("Name is required"); 
    }
    
    // check for duplicates and rename if needed (like google drive)
    const uniqueName = getUniqueName(data.name, data.parentId || null, data.ownerId);
    
    const id = uuidv4(); 
    const newFile = { 
        id: id,
        name: uniqueName, // use unique name if duplicate exists
        type: data.type || 'file',
        parentId: data.parentId || null,
        ownerId: data.ownerId,
        createdAt: new Date()
    };
    if (newFile.type === 'file') {
        try {
            // sanitize filename for c++ backend
            const storageName = StorageNameMapper.sanitize(uniqueName);
            newFile.storageName = storageName;
            
            const response = await tcpClient.postFile(storageName, data.content || ""); 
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
                const oldStorageName = StorageNameMapper.getStorageName(file);
                const newStorageName = StorageNameMapper.sanitize(data.name);
                
                const content = await tcpClient.getFile(oldStorageName);
                await tcpClient.postFile(newStorageName, content);
                await tcpClient.deleteFile(oldStorageName);
                
                file.storageName = newStorageName;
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
            const storageName = StorageNameMapper.getStorageName(file);
            const response = await tcpClient.deleteFile(storageName); 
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
