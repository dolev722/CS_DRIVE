#pragma once
#include <string>

class IOutputWriter {
public:
    virtual void write(const std::string& message) = 0; 
    virtual void writeLine(const std::string& message) = 0; 
    
    // Virtual Destructor
    virtual ~IOutputWriter() = default; 
};