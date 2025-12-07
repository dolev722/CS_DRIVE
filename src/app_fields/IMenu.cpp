#include "IMenu.h"
#include <sstream> 
#include <iostream>
#include <string>
#include <fstream>
#include <filesystem>
#include <cstdlib>
#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"

// print the menu
void IMenu::displayMenu() const{
    //std::cout << "menu"<< std::endl; 
}
void IMenu::displayError(const std::string& message) {
    writer.write(message);
}

std::string IMenu::nextCommand() {
    // print the menu
    displayMenu();
    // read the input from the user - the command
    std::string input;
    input = writer.readWord();
    return input; // temporary string
    
}