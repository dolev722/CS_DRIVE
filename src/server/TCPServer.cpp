#include "TCPServer.h"
#include <cstring>
#include <iostream>

// constructor
TCPServer::TCPServer(int port) : port(port), server_socket(-1), running(false) {
}

// destructor - ensure socket is closed
TCPServer::~TCPServer() {
    stop();
}

// start the server (create socket, bind, listen)
bool TCPServer::start() {
    // validate port number
    if (port <= 0 || port > 65535) {
        return false;
    }

    // create socket
    server_socket = socket(AF_INET, SOCK_STREAM, 0);
    if (server_socket == -1) {
        return false;
    }

    // set socket option to reuse address (allows quick restart)
    int opt = 1;
    if (setsockopt(server_socket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt)) < 0) {
        close(server_socket);
        server_socket = -1;
        return false;
    }

    // bind to port
    sockaddr_in server_addr{};
    server_addr.sin_family = AF_INET;
    server_addr.sin_addr.s_addr = INADDR_ANY;  // listen on all interfaces
    server_addr.sin_port = htons(port);

    if (bind(server_socket, (struct sockaddr*)&server_addr, sizeof(server_addr)) < 0) {
        close(server_socket);
        server_socket = -1;
        return false;
    }

    // listen for connections (backlog of 10)
    if (listen(server_socket, 10) < 0) {
        close(server_socket);
        server_socket = -1;
        return false;
    }

    running = true;
    return true;
}

// stop the server
void TCPServer::stop() {
    if (server_socket != -1) {
        close(server_socket);
        server_socket = -1;
    }
    running = false;
}

// accept a client connection (blocking call)
int TCPServer::acceptClient() {
    if (!running || server_socket == -1) {
        return -1;
    }

    sockaddr_in client_addr{};
    socklen_t client_len = sizeof(client_addr);

    // accept blocks until a client connects
    int client_socket = accept(server_socket, (struct sockaddr*)&client_addr, &client_len);
    
    return client_socket;
}

// check if server is running
bool TCPServer::isRunning() const {
    return running;
}

// get port number
int TCPServer::getPort() const {
    return port;
}
