#include "SocketWriter.h"
#include <sys/socket.h>
#include <unistd.h>
#include <cstring>
#include <iostream>

// write message to socket without adding newline
void SocketWriter::write(const std::string& message) {
    send(client_socket_fd, message.c_str(), message.length(), 0);
}

// write message to socket with newline appended
void SocketWriter::writeLine(const std::string& message) {
    std::string line = message + "\n";
    send(client_socket_fd, line.c_str(), line.length(), 0);
}

// read complete line from socket until newline character (newline is not included in returned string)
std::string SocketWriter::readLine(bool ignoreFirstChar) {
    std::string result;
    char c;
    bool first = true;
    
    while (true) {
        // read one character at a time from socket
        ssize_t bytes_read = recv(client_socket_fd, &c, 1, 0);
        
        // check for connection close or error
        if (bytes_read <= 0) {
            break;
        }
        
        // stop at newline
        if (c == '\n') {
            break;
        }
        
        // skip first character if requested
        if (first && ignoreFirstChar) {
            first = false;
            continue;
        }
        
        result += c;
        first = false;
    }
    
    return result;
}

// read from socket until whitespace character (space, tab, or newline)
std::string SocketWriter::readWord() {
    std::string result;
    char c;
    
    while (true) {
        // read one character at a time from socket
        ssize_t bytes_read = recv(client_socket_fd, &c, 1, 0);
        
        // check for connection close or error
        if (bytes_read <= 0) {
            break;
        }
        
        // stop at whitespace or newline
        if (c == ' ' || c == '\n' || c == '\t') {
            break;
        }
        
        result += c;
    }
    
    return result;
}
