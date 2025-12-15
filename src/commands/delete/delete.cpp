#include "delete.h"
#include <sstream>
#include <string>

Delete::Delete(std::shared_ptr<filemanager> fm) : fm(fm) {}

void Delete::execute(std::string rest_of_line) {
    std::stringstream ss(rest_of_line);
    
    if (!(ss >> filename)) {
        writer.write("400 Bad Request\n");
        return; 
    }
    
    std::string extra;
    if (ss >> extra) {
        writer.write("400 Bad Request\n");
        return;
    }

    try {
        if (fm->deleteFile(filename)) {
            writer.write("204 No Content\n");
        } else {
            writer.write("404 Not Found\n");
        }
    } 
    catch (...) {
        writer.write("500 Internal Server Error\n");
    }
}