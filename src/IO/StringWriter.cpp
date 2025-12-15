#include "StringWriter.h"
#include <iostream>


void StringWriter::write(const std::string& message) {
    std::cout << message;
}

void StringWriter::writeLine(const std::string& message) {
    std::cout << message << "\n";
}
std::string StringWriter::readLine(bool ignoreFirstChar) {
    std::string input;
    if(ignoreFirstChar){
        std::cin.ignore(1);
    }
    std::getline(std::cin, input); 
    return input;
}
std::string StringWriter::readWord() {
    std::string input;
    std::cin >> input;
    return input;
}