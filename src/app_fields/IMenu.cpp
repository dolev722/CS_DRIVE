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

IMenu::IMenu() : writer(std::make_unique<StringWriter>()) {}

// print the menu
void IMenu::displayMenu() const{
    //std::cout << "menu"<< std::endl; 
}
void IMenu::displayError(const std::string& message) const {
    //std::cout << message << std::endl;
}

std::string IMenu::nextCommand() {
    // print the menu
    displayMenu();
    // read the input from the user - the command
    std::string input;
    input = writer.readWord();
    return input; // temporary string
    
}