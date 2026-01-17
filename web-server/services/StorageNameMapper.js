// helper class to translate user filenames to c++ safe filenames
// the c++ backend cant handle special chars so we sanitize them

class StorageNameMapper {
    // sanitize filename for c++ storage - replaces special chars with underscores
    static sanitize(originalName) {
        if (!originalName) return '';
        
        // split name and extension so we keep the extension intact
        const lastDotIndex = originalName.lastIndexOf('.');
        const hasExtension = lastDotIndex > 0;
        
        const name = hasExtension ? originalName.substring(0, lastDotIndex) : originalName;
        const extension = hasExtension ? originalName.substring(lastDotIndex) : '';
        
        // keep only letters, numbers, underscore and hyphen in the name
        const sanitizedName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
        const sanitizedExtension = extension.replace(/[^a-zA-Z0-9.]/g, '');
        
        return sanitizedName + sanitizedExtension;
    }
    
    // get the storage name for a file (uses sanitized version if available)
    static getStorageName(file) {
        return file.storageName || this.sanitize(file.name);
    }
}

module.exports = StorageNameMapper;
