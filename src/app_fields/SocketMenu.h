#ifndef SOCKETMENU_H
#define SOCKETMENU_H
#include <string>
#include "IOutputWriter.h"
#include "SocketWriter.h"

// manages interaction with client over socket
class SocketMenu {
public:
    // constructor receives client socket file descriptor
    SocketMenu(int client_socket);
    
    // read command from client socket
    std::string nextCommand();
    
    SocketWriter writer;
    
    // send error message to client
    void displayError(const std::string& message);
};

#endif // SOCKETMENU_H
