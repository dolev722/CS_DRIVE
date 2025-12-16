#include "TCPServer.h"
#include "ClientHandler.h"
#include "command.h"
#include "commands/add/add.h"
#include "commands/get/get.h"
#include "commands/search/search.h"
#include "commands/delete/delete.h"
#include "commands/utils/filemanager.h"
#include <iostream>
#include <thread>
#include <map>
#include <string>
#include <cstdlib>
#include <memory>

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

    // Initialize the shared filemanager instance to ensure a single mutex for all threads
    std::shared_ptr<filemanager> fm = std::make_shared<filemanager>();

    // create command map
    std::map<std::string, ICommand*> commands;
    commands["post"] = new Add(fm);
    commands["search"] = new Search(fm);
    commands["get"] = new Get(fm);
    commands["delete"] = new Delete(fm);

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
