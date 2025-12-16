#include "TCPServer.h"
#include "ClientHandler.h"
#include "command.h"
#include "add.h"
#include "get.h"
#include "search.h"
#include "delete.h"
#include <iostream>
#include <thread>
#include <map>
#include <string>
#include <cstdlib>

int main(int argc, char* argv[]) {
    // check command line arguments
    if (argc != 2) {
        std::cerr << "Usage: " << argv[0] << " <port>" << std::endl;
        return 1;
    }

    // parse port number
    int port = std::atoi(argv[1]);
    if (port <= 0 || port > 65535) {
        std::cerr << "Invalid port number. Must be between 1 and 65535." << std::endl;
        return 1;
    }

    // create command map
    std::map<std::string, ICommand*> commands;
    commands["post"] = new Add();
    commands["search"] = new Search();
    commands["get"] = new Get();
    commands["delete"] = new Delete();

    // create and start TCP server
    TCPServer server(port);
    if (!server.start()) {
        std::cerr << "Failed to start server on port " << port << std::endl;
        return 1;
    }

    std::cout << "Server listening on port " << port << std::endl;

    // accept clients in loop (never terminates)
    while (true) {
        // accept new client connection (blocking)
        int client_socket = server.acceptClient();
        
        if (client_socket < 0) {
            std::cerr << "Failed to accept client connection" << std::endl;
            continue;
        }

        std::cout << "New client connected" << std::endl;

        // create new thread for this client
        std::thread client_thread(ClientHandler::handleClient, client_socket, commands);
        
        // detach thread so it runs independently
        client_thread.detach();
    }

    // cleanup (never reached, but good practice)
    delete commands["post"];
    delete commands["search"];
    delete commands["get"];
    delete commands["delete"];

    return 0;
}
