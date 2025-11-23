#include "imenu.h"
#include <sstream> 

void IMenu::displayMenu() const{
    //std::cout << "\n";
}
void IMenu::displayError(const std::string& message) const {
    //std::cout << "\n";
}

std::vector<std::string> IMenu::nextCommand() {
    // print the menu
    displayMenu();
    // read the input from the user - the command
    return {};
    
}