#include "get.h"
#include "../utils/utils.h"
#include <sstream>
#include <string>

Get::Get(std::shared_ptr<filemanager> fm) : fm(fm) {}

void Get::execute(std::string rest_of_line) {
    std::string str;
    std::stringstream ss(rest_of_line);
    
    if (!(ss >> filename)) {
        str += "400 Bad Request\n";
        writer.write(str);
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
        writer.write(str);
    } else {
        str += "404 Not Found\n";
        writer.write(str);
    }
}