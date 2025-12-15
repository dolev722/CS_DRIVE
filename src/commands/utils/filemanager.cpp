#include "filemanager.h"
#include <fstream>
#include <iostream>
#include <cstdlib>
#include <sstream>

namespace fs = std::filesystem;

filemanager::filemanager() {
    const char* dir = std::getenv("COMPRESSION_DIR");
    compression_dir = (dir != nullptr) ? std::string(dir) : ".";
}

std::string filemanager::getFilePath(const std::string& filename) const {
    return compression_dir + "/" + filename;
}

void filemanager::setCompressionDir(const std::string& dir) {
    std::lock_guard<std::mutex> lock(file_mutex);
    compression_dir = dir;
}

bool filemanager::writeFile(const std::string& filename, const std::string& content) {
    std::lock_guard<std::mutex> lock(file_mutex);
    std::string path = getFilePath(filename);
    
    if (fs::exists(path)) return false; 
    
    std::ofstream file(path);
    if (!file.is_open()) return false;
    
    file << content;
    return true;
}

bool filemanager::readFile(const std::string& filename, std::string& output) {
    std::lock_guard<std::mutex> lock(file_mutex);
    std::string path = getFilePath(filename);
    
    if (!fs::exists(path)) return false;

    std::ifstream file(path);
    if (!file.is_open()) return false;

    std::stringstream buffer;
    buffer << file.rdbuf();
    output = buffer.str();
    return true;
}

bool filemanager::deleteFile(const std::string& filename) {
    std::lock_guard<std::mutex> lock(file_mutex);
    std::string path = getFilePath(filename);
    
    if (!fs::exists(path)) return false;

    // fs::remove throws on failure
    fs::remove(path);
    
    return true;
}

std::vector<std::string> filemanager::listFiles() const {
    std::lock_guard<std::mutex> lock(file_mutex);
    std::vector<std::string> files;
    
    if (fs::exists(compression_dir)) {
        for (const auto& entry : fs::directory_iterator(compression_dir)) {
            if (entry.is_regular_file()) {
                files.push_back(entry.path().filename().string());
            }
        }
    }
    return files;
}