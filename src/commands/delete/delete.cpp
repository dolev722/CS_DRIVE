#include "delete.h"
#include "../utils/utils.h"
#include <iostream>
#include <fstream>
#include <filesystem>
#include <cstdlib>
#include <sstream>
#include <string>
#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "file_lock.h"

namespace fs = std::filesystem;
Delete::Delete(const std::string& filename) : filename(filename) {}

std::string Delete::getCompressionDir() {
    // get env var
    const char* dir = std::getenv("COMPRESSION_DIR");
    if (dir != nullptr) {
        return std::string(dir);
    }
    return ".";
}

void Delete::execute(std::string rest_of_line) {
    // TEMPORARY: Lock for thread-safe file operations
    std::lock_guard<std::mutex> lock(global_file_mutex);
    
    std::string str;
    // parse filename
    std::stringstream ss(rest_of_line);
    if (!(ss >> filename)) {
        str += "400 Bad Request\n";
        writer.write(str);
        return; 
    }
    std::string extra;
    if (ss >> extra) {
        writer.write("400 Bad Request\n");
        return;
    }

    std::string dir = getCompressionDir();
    fs::path filepath = fs::path(dir) / filename;

    // check if file exists
    if (!fs::exists(filepath)) {
        str += "404 Not Found\n";
        writer.write(str);
        return; 
    }

    try {
        fs::remove(filepath);
        str += "204 No Content\n";
        writer.write(str);
    } catch (...) {
        str = "500 Internal Server Error\n";
        writer.write(str);
    }
}
