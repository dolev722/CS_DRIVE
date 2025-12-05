#pragma once
#include "IOutputWriter.h"

class SocketWriter : public IOutputWriter {
private:
    int client_socket_fd; 

public:
    SocketWriter(int fd) : client_socket_fd(fd) {}

    void write(const std::string& message) override; 
    void writeLine(const std::string& message) override;
    
    ~SocketWriter() override = default; 
};