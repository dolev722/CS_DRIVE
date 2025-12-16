#ifndef FILEMANAGER_H
#define FILEMANAGER_H

#include <string>
#include <mutex>
#include <vector>
#include <filesystem>

class filemanager {
private:
    mutable std::mutex file_mutex; 
    std::string compression_dir;
    std::string getFilePath(const std::string& filename) const;

public:
    filemanager();
    void setCompressionDir(const std::string& dir);
    std::string getCompressionDir() const;
    
    bool writeFile(const std::string& filename, const std::string& content);
    bool readFile(const std::string& filename, std::string& output);
    bool deleteFile(const std::string& filename);
    std::vector<std::string> listFiles() const;
};

#endif