#include "SocketMenu.h"
#include <iostream>

// constructor
SocketMenu::SocketMenu(int client_socket) : writer(client_socket) {
}

// read command from client socket and return it
std::string SocketMenu::nextCommand() {
    return writer.readWord();
}

// send error message to client
void SocketMenu::displayError(const std::string& message) {
    writer.write(message);
}
