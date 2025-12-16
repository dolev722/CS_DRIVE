#pragma once
#include <string>
#include <iostream>


class IOutputWriter {
public:
    virtual void write(const std::string& message) = 0; 
    virtual void writeLine(const std::string& message) = 0; 
    //read line, if need - ignore the first char
    virtual std::string readLine(bool ignoreFirstChar = false) = 0;
    // read one word till the whitespace
    virtual std::string readWord() = 0;
    
    // Virtual Destructor
    virtual ~IOutputWriter() = default; 
};