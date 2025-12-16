#include "add.h"
#include <fstream>
#include <filesystem>
#include <cstdlib>
#include <sstream>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include <string>
#include <memory>
#include "SocketWriter.h"

namespace fs = std::filesystem;

// Constructor injection: Initialize with the shared filemanager
Add::Add(std::shared_ptr<filemanager> fm) : fm(fm) {}

std::string Add::compressRLE(const std::string& input) {
    // edge case - empty string
    if (input.empty()) {
        return "";
    }

    std::string compressed = "";
    char curr_char = input[0];
    int count = 1;

    // iterate through the rest of the input string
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

// execute method implementation - delegates to two-parameter version
void Add::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

// execute method with custom output writer
void Add::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    std::string str;
    std::string filename;
    std::string text;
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
    
    // Compress the text using the RLE algorithm
    std::string compressed_text = compressRLE(text);

    // Delegate write operation to the thread-safe filemanager
    // returns true if successful, false if file already exists
    if (fm->writeFile(filename, compressed_text)) {
        str += "201 Created\n";
    } else {
        // File exists or could not be opened
        str += "404 Not Found\n";
    }
    
    output_writer.write(str);
}
