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
    std::string str;
    
    if (rest_of_line.empty()) {
        str += "400 Bad Request\n";
        output_writer.write(str);
        return;
    }
    
    std::vector<std::string> found_list;
    
    // Retrieve file list using thread-safe manager
    std::vector<std::string> files = fm->listFiles();

    // Iterate through files to find matches in filename or content
    for (const auto& file_name : files) {
        std::string raw_content;
        
        if (fm->readFile(file_name, raw_content)) {
            std::string context = decompress(raw_content);
            
            if (context.find(rest_of_line) != std::string::npos || 
                file_name.find(rest_of_line) != std::string::npos) {
                found_list.push_back(file_name);
            }
        }
    }

    str += "200 Ok\n\n";
    if (found_list.empty()){
        output_writer.write(str);
        return;
    }

    // Sort results for consistent ordering across platforms
    std::sort(found_list.begin(), found_list.end());

    size_t size = found_list.size();
    for (size_t i = 0; i < size; i++) {
        str += found_list[i];
        if (i < size - 1) { 
            str += " ";
        }
    }
    str += "\n";
    output_writer.write(str);
}
