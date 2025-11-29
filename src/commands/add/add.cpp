#include "add.h"
#include <fstream>
#include <filesystem>
#include <cstdlib>
#include <sstream>

namespace fs = std::filesystem;

// constructor
Add::Add(const std::string& filename, const std::string& text) 
    : filename(filename), text(text) {
}

std::string Add::compressRLE(const std::string& input) {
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

    std::string Add::getCompressionDir() {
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
void Add::execute(std::string rest_of_line) {
    std::stringstream ss(rest_of_line); 
    if (!(ss >> filename)) {
        return; 
    }

    std::getline(ss >> std::ws, text);
    // compress text
    std::string compressed_text = compressRLE(text);

    // get directory and construct full path
    std::string dir = getCompressionDir();
    std::string filepath = dir + "/" + filename;

    // check if file already exists - if so, this is an invalid command, return early
    if (std::filesystem::exists(filepath)) {
        return;
    }

    // compress text
    std::string compressed_text = compressRLE(text);

    // write compressed text to file
    std::ofstream file(filepath);
    if (file.is_open()) {
        file << compressed_text;
        file.close();
    }
}
