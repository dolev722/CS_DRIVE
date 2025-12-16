#ifndef CLIENTHANDLER_H
#define CLIENTHANDLER_H

#include <map>
#include <string>
#include "command.h"

// handles individual client connection in separate thread
class ClientHandler {
private:
    int client_socket;
    std::map<std::string, ICommand*> commands;

public:
    // constructor receives client socket and command map
    ClientHandler(int socket, std::map<std::string, ICommand*> commands);
    
    // run command loop for this client (blocks until client disconnects)
    void run();
    
    // static entry point for thread creation
    static void handleClient(int socket, std::map<std::string, ICommand*> commands);
};

#endif // CLIENTHANDLER_H
