#include "post.h"
#include <fstream>
#include <filesystem>
#include <cstdlib>
#include <sstream>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include <string>
#include <memory>
#include "SocketWriter.h"
#include "file_lock.h"

namespace fs = std::filesystem;
// constructor
Post::Post(const std::string& filename, const std::string& text) 
    : filename(filename), text(text) {
}

std::string Post::compressRLE(const std::string& input) {
    // edge case - empty string
    if (input.empty()) {
        return "";
    }

    std::string compressed = "";
    char curr_char = input[0];
    int count = 1;

    // iterate through the rest of the input stringf
    for (size_t i = 1; i < input.length(); i++) {
        // if we're below count of 9 and same char, keep counting
        if (input[i] == curr_char && count < 9){
            count++;
        } else {
            // if diff character or count reached 9, create digit-letter pair
            compressed += std::to_string(count) + curr_char;

            // start new count
            curr_char = input[i];
            count = 1;
        }
    }

    // append last pair
    compressed += std::to_string(count) + curr_char;
    return compressed;
}

    std::string Post::getCompressionDir() {
        // get env variable
        const char* dir = std::getenv("COMPRESSION_DIR");

        // return directory path or current dir if environment variable not set
        if (dir != nullptr) {
            return std::string(dir);
        } else {
            return ".";
        }
    }

// execute method implementation
void Post::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

void Post::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    // TEMPORARY: lock for thread-safe file operations
    std::lock_guard<std::mutex> lock(global_file_mutex);
    
    std::string str;
    std::stringstream ss(rest_of_line); 
    if (!(ss >> filename)) {
        str += "404 Not Found\n";
        output_writer.write(str);
        return; 
    }
    // Find where filename ends and get everything after the first space
    size_t pos = rest_of_line.find(filename);
    if (pos != std::string::npos) {
        size_t text_start = pos + filename.length();
        // Skip exactly one space if present
        if (text_start < rest_of_line.length() && rest_of_line[text_start] == ' ') {
            text_start++;
        }
        text = rest_of_line.substr(text_start);
    } else {
        text = "";
    }
    std::string compressed_text = compressRLE(text);

    // get directory and construct full path
    std::string dir = getCompressionDir();
    std::string filepath = dir + "/" + filename;

    // check if file already exists - if so, this is an invalid command, return early
    if (std::filesystem::exists(filepath)) {
        str += "404 Not Found\n";
        output_writer.write(str);
        return;
    }

    // write compressed text to file
    std::ofstream file(filepath);
    if (file.is_open()) {
        file << compressed_text;
        str += "201 Created\n";
        file.close();
    }
    output_writer.write(str);
}
