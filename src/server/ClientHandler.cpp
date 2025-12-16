#include "ClientHandler.h"
#include "SocketMenu.h"
#include "app.h"
#include <unistd.h>
#include <algorithm>

// constructor
ClientHandler::ClientHandler(int socket, std::map<std::string, ICommand*> commands) 
    : client_socket(socket), commands(commands) {
}

// convert string to lowercase
std::string toLower(const std::string& s) {
    std::string result = s;
    std::transform(result.begin(), result.end(), result.begin(),
                   [](unsigned char c){ return std::tolower(c); });
    return result;
}

// run command loop for this client
void ClientHandler::run() {
    // create socket-based menu for this client
    SocketMenu menu(client_socket);
    
    // run command loop until client disconnects
    while (true) {
        std::string cmd = menu.nextCommand();
        
        // check if client disconnected (empty command)
        if (cmd.empty()) {
            break;
        }
        
        std::string task = toLower(cmd);
        
        if (commands.count(task)) {
            try {
                std::string rest_of_line = menu.writer.readLine(false);
                commands[task]->execute(rest_of_line, menu.writer);
            }
            catch(...){
                menu.displayError("400 Bad Request\n");
            }
        }
        else {
            menu.displayError("400 Bad Request\n");
        }
    }
    
    // close socket when client disconnects
    close(client_socket);
}

// static entry point for thread creation
void ClientHandler::handleClient(int socket, std::map<std::string, ICommand*> commands) {
    ClientHandler handler(socket, commands);
    handler.run();
}
