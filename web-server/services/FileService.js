const tcpClient = require('./TCPClient');
const { v4: uuidv4 } = require('uuid');
const StorageNameMapper = require('./StorageNameMapper');
const PersistenceService = require('./PersistenceService');

// Load files from persistent storage on startup
let files = PersistenceService.loadFiles();
console.log(`[FileService] Loaded ${files.length} files from persistent storage`);

// Helper to save files after each modification
const saveFiles = () => {
    PersistenceService.saveFiles(files);
};

exports.getAllFiles = (parentId) => {
    // If no parentId argument or explicitly undefined/null from controller, return ALL files
    // Otherwise filter by the specified parentId
    console.log(`[FileService.getAllFiles] Called with parentId: ${parentId} (type: ${typeof parentId})`);
    console.log(`[FileService.getAllFiles] Total files in memory: ${files.length}`);
    
    // Return all files if parentId is not provided as an argument
    if (arguments.length === 0 || parentId === undefined || parentId === null) {
        const result = files.filter(file => !file.deleted);
        console.log(`[FileService.getAllFiles] Returning ALL files (${result.length}):`, result.map(f => ({ id: f.id, name: f.name, parentId: f.parentId })));
        return result;
    }
    
    // Filter by specific parentId
    const result = files.filter(file => file.parentId === parentId && !file.deleted);
    console.log(`[FileService.getAllFiles] Returning files with parentId=${parentId} (${result.length}):`, result.map(f => ({ id: f.id, name: f.name, parentId: f.parentId })));
    return result;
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
        createdAt: new Date(),
        deleted: false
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
    saveFiles(); // Persist to storage
    console.log(`[FileService] Created file/folder: ${newFile.name} (id: ${newFile.id}, parentId: ${newFile.parentId})`);
    console.log(`[FileService] Total files in memory: ${files.length}`);
    console.log('[FileService] All files:', files.map(f => ({ id: f.id, name: f.name, parentId: f.parentId })));
    return newFile;
};

exports.updateFile = async (id, data) => {
    const file = files.find(f => f.id === id);
    if (!file) {
        return null;
    }

    // Handle content update for files
    if (data.content !== undefined && file.type === 'file') {
        try {
            const storageName = StorageNameMapper.getStorageName(file);
            await tcpClient.postFile(storageName, data.content);
        } catch (error) {
            console.error("Failed to update file content in C++ storage:", error);
            throw new Error("Content update failed");
        }
    }

    // Handle name update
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

    saveFiles(); // Persist to storage
    return file;
};

exports.deleteFile = async (id) => {
    const file = files.find(f => f.id === id);
    if (!file) return false;

    // Soft delete - mark as deleted instead of removing
    file.deleted = true;
    file.deletedAt = new Date();

    // Recursively soft delete children if it's a folder
    if (file.type === 'folder') {
        const children = files.filter(f => f.parentId === id && !f.deleted);
        for (const child of children) {
            await exports.deleteFile(child.id);
        }
    }

    saveFiles(); // Persist to storage
    return true;
};

exports.searchFiles = async (query) => {
    try {
        const rawResponse = await tcpClient.searchFile(query); 
        
        // remove the "200 Ok" header and extra newlines
        const cleanContent = rawResponse.replace("200 Ok", "").trim();        
        
        // Get matching file names from C++ backend
        const matchedNames = cleanContent ? cleanContent.split(/\s+/) : [];
        const matchedFiles = files.filter(file => 
            matchedNames.includes(file.name) && !file.deleted
        );
        
        // Also search folders locally (C++ backend only stores files)
        const matchedFolders = files.filter(file => 
            file.type === 'folder' && 
            !file.deleted &&
            file.name.toLowerCase().includes(query.toLowerCase())
        );
        
        // Combine results and remove duplicates
        const allMatches = [...matchedFiles, ...matchedFolders];
        const uniqueMatches = Array.from(new Map(allMatches.map(f => [f.id, f])).values());
        
        return uniqueMatches;
    } catch (error) {
        console.error("Search failed:", error);
        // Fallback: search all items locally (both files and folders)
        return files.filter(file => 
            !file.deleted &&
            file.name.toLowerCase().includes(query.toLowerCase())
        );
    }
};

// get files in trash for a user
exports.getTrashedFiles = (userId) => {
    return files.filter(file => file.deleted === true && file.ownerId === userId);
};

// restore a file from trash
exports.restoreFile = (id) => {
    const file = files.find(f => f.id === id);
    if (!file) return false;
    
    file.deleted = false;
    delete file.deletedAt;
    saveFiles(); // Persist to storage
    return true;
};

// permanently delete a file (actually remove it)
exports.permanentlyDeleteFile = async (id) => {
    const index = files.findIndex(f => f.id === id);
    if (index === -1) return false;

    const file = files[index];

    // Delete from C++ storage if it's a file
    if (file.type === 'file') {
        try {
            const storageName = StorageNameMapper.getStorageName(file);
            await tcpClient.deleteFile(storageName);
        } catch (error) {
            console.error("Failed to delete from C++ server:", error);
            // Continue anyway to remove from metadata
        }
    } else if (file.type === 'folder') {
        // Permanently delete all children
        const children = files.filter(f => f.parentId === id);
        for (const child of children) {
            await exports.permanentlyDeleteFile(child.id);
        }
    }

    // Actually remove from array
    files.splice(index, 1);
    saveFiles(); // Persist to storage
    return true;
};

// get files shared with a user (where user has permissions)
exports.getSharedWithUser = (userId, PermissionService) => {
    // Get all permissions for this user
    const userPermissions = PermissionService.getPermissionsByUserId(userId);
    
    // Create a map of fileId -> permission level
    const permissionMap = {};
    userPermissions.forEach(p => {
        permissionMap[p.fileId] = p.permission;
    });
    
    // Get the fileIds from those permissions
    const sharedFileIds = userPermissions.map(p => p.fileId);
    
    // Return all shared files (not just top-level) so users can navigate into folders
    const sharedFiles = files.filter(file => {
        // Must be shared with user
        if (!sharedFileIds.includes(file.id)) return false;
        // Must not be deleted
        if (file.deleted) return false;
        // Must not be owned by user
        if (file.ownerId === userId) return false;
        
        return true;
    });
    
    // Return with permission level included
    return sharedFiles.map(file => ({
        ...file,
        userPermission: permissionMap[file.id]
    }));
};

exports.resetStorage = () => {
    files = [];
};
