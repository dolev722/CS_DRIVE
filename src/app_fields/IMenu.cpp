#include "IMenu.h"
#include <sstream> 
#include <iostream>
#include <string>
#include <fstream>
#include <filesystem>
#include <cstdlib>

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
    std::cin >> input;
    return input; // temporary string
    
}