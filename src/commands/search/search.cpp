#include "search.h"
#include "../utils/utils.h"
#include <algorithm>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

Search::Search(std::shared_ptr<filemanager> fm) : fm(fm) {}

void Search::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

void Search::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    std::string response;

    // Trim trailing control characters (CR/LF/TAB) from the search query.
    // This ensures accurate matching even if the client sends '\r\n'.
    // We keep spaces as they are valid search characters.
    if (!rest_of_line.empty()) {
        size_t end = rest_of_line.find_last_not_of("\n\r\t");
        if (end != std::string::npos) {
            rest_of_line.erase(end + 1);
        } else {
            // String contains only \n\r\t characters
            rest_of_line.clear();
        }
    }

    // Validate that the search query is not empty after trimming
    if (rest_of_line.empty()) {
        output_writer.write("400 Bad Request\n");
        return;
    }
    
    std::vector<std::string> found_files;
    
    // Retrieve the list of all files using the thread-safe file manager
    std::vector<std::string> all_files = fm->listFiles();

    // Iterate through all files to find matches in either the filename or the content
    for (const auto& filename : all_files) {
        std::string raw_content;
        
        if (fm->readFile(filename, raw_content)) {
            try {
                // Decompress the file content to perform the search
                std::string content = decompress(raw_content);
                
                // Check if the query string exists in the decompressed content OR in the filename
                if (content.find(rest_of_line) != std::string::npos || 
                    filename.find(rest_of_line) != std::string::npos) {
                    found_files.push_back(filename);
                }
            } catch (...) {
                // If decompression fails (e.g., file is not compressed), fallback to searching the filename only
                if (filename.find(rest_of_line) != std::string::npos) {
                     found_files.push_back(filename);
                }
            }
        }
    }

    // Prepare the success header required by the protocol
    response += "200 Ok\n\n";

    if (found_files.empty()) {
        output_writer.write(response);
        return;
    }

    // Sort results alphabetically to ensure deterministic output
    std::sort(found_files.begin(), found_files.end());

    // Format the list of found files separated by spaces
    size_t size = found_files.size();
    for (size_t i = 0; i < size; i++) {
        response += found_files[i];
        if (i < size - 1) { 
            response += " ";
        }
    }
    response += "\n";
    
    output_writer.write(response);
}