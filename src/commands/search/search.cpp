#include "search.h"
#include "../utils/utils.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <filesystem>
#include <cstdlib>
#include <stdexcept>
#include <string>
#include <memory>
#include <vector>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "file_lock.h"

Search::Search(const std::string& filecontext) : filecontext(filecontext) {
}

std::string Search::getCompressionDir() {
    // get env variable
    const char* dir = std::getenv("COMPRESSION_DIR");

    // return directory path or current dir if environment variable not set
    if (dir != nullptr) {
        return std::string(dir);
    } else {
        return ".";
    }
}

std::string Search::readFile(const std::string& filepath) {
    std::ifstream file(filepath);

    // if file doesnt exist, return empty string
    if(!file.is_open()) {
        return "";
    }

    // read file contents
    return std::string((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
}

void Search::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

void Search::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    // TEMPORARY: lock for thread-safe file operations
    std::lock_guard<std::mutex> lock(global_file_mutex);
    
    std::string str;
    // Empty search string should return nothing
    if (rest_of_line.empty()) {
        str += "400 Bad Request\n";
        output_writer.write(str);
        return;
    }
    
    std::string dir = getCompressionDir();
    std::vector<std::string> found_list;
    try{
        for(const auto& current:std::filesystem::directory_iterator(dir)) {
            if (current.is_regular_file()) {
                std::string file_name = current.path().filename().string();
                std::string full_path = dir + "/" + file_name;
                std::string url_context = readFile(full_path);
                std::string context = decompress(url_context);
                if (context.find(rest_of_line)!=std::string::npos || file_name.find(rest_of_line) != std::string::npos) {
                    found_list.push_back(file_name);
                }
            }
        }
    }
    catch (const std::filesystem::filesystem_error& e) {
    }
    str+="200 Ok\n\n";
    if (found_list.empty()){
        output_writer.write(str);
        return;
    }

    size_t size=found_list.size();
    for (int i=0; i<size; i++) {
        str += found_list[i];
        if(i<size-1) { //if this is not the last one on the list
            str += " ";
        }
    }
    str += "\n";
    output_writer.write(str);
}
