#include "delete.h"
#include <sstream>
#include <string>

Delete::Delete(std::shared_ptr<filemanager> fm) : fm(fm) {}

void Delete::execute(std::string rest_of_line) {
    execute(rest_of_line, writer);
}

void Delete::execute(std::string rest_of_line, IOutputWriter& output_writer) {
    std::string filename;
    std::stringstream ss(rest_of_line);
    
    if (!(ss >> filename)) {
        output_writer.write("400 Bad Request\n");
        return; 
    }
    
    std::string extra;
    if (ss >> extra) {
        output_writer.write("400 Bad Request\n");
        return;
    }

    try {
        if (fm->deleteFile(filename)) {
            output_writer.write("204 No Content\n");
        } else {
            output_writer.write("404 Not Found\n");
        }
    } 
    catch (...) {
        output_writer.write("500 Internal Server Error\n");
    }
}
