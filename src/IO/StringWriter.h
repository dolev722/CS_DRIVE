#pragma once
#include "IOutputWriter.h"
#include <sstream>
#include <iostream>


class StringWriter : public IOutputWriter {
private:
    std::stringstream buffer; 

public:
    void write(const std::string& message) override; 
    void writeLine(const std::string& message) override;
    std::string readLine(bool ignoreFirstChar = false) override;
    std::string readWord() override;
    
    std::string getContent() const {
        return buffer.str();
    }
    
    void clear() {
        buffer.str(""); 
        buffer.clear(); 
    }
    
    ~StringWriter() override = default;
};
