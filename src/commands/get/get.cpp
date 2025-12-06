#include "get.h"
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

namespace fs = std::filesystem;
Get::Get() : writer(std::make_unique<StringWriter>()) {}
Get::Get(const std::string& filename) : filename(filename) {}

std::string Get::getCompressionDir() {
    // get env var
    const char* dir = std::getenv("COMPRESSION_DIR");
    if (dir != nullptr) {
        return std::string(dir);
    }
    return ".";
}

void Get::execute(std::string rest_of_line) {
    std::string str;
    // parse filename
    std::stringstream ss(rest_of_line);
    if (!(ss >> filename)) {
        return; 
    }

    std::string dir = getCompressionDir();
    fs::path filepath = fs::path(dir) / filename;

    // check if file exists
    if (!fs::exists(filepath)) {
        return; 
    }

    std::ifstream file(filepath);
    if (!file.is_open()) return;

    // read content
    std::stringstream buffer;
    buffer << file.rdbuf();
    std::string content = buffer.str();
    file.close();

    // decompress and print
    str += << decompress(content) << std::endl;
    str += "200 Ok";
    writer.write(str);
}

