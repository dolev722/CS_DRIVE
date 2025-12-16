#include "get.h"
#include "../utils/utils.h"
#include <sstream>
#include <string>

Get::Get(std::shared_ptr<filemanager> fm) : fm(fm) {}

void Get::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

void Get::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    std::string str;
    std::string filename;
    std::stringstream ss(rest_of_line);
    
    if (!(ss >> filename)) {
        str += "400 Bad Request\n";
        output_writer.write(str);
        return; 
    }

    std::string content;

    // Use filemanager to read safely
    if (fm->readFile(filename, content)) {
        str += "200 Ok\n\n";
        if (!content.empty()) {
            str += decompress(content);
            str += "\n";
        }
        output_writer.write(str);
    } else {
        str += "404 Not Found\n";
        output_writer.write(str);
    }
}
