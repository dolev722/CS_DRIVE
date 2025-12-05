#include "StringWriter.h"

void StringWriter::write(const std::string& message) {
    buffer << message;
}

void StringWriter::writeLine(const std::string& message) {
    buffer << message << "\n";
}