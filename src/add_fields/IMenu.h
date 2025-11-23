#ifndef IMENU_H
#define IMENU_H

#include <string>
#include <vector>
#include <iostream>

// Responsible for managing interaction with the user (displaying a menu, receiving input).
class IMenu {
private:
    // print the menu
    void displayMenu();

public:
    //defultive constructor
    IMenu() = default; 
    // read input from the user
    std::vector<std::string> nextCommand();
    //what to do in case of error
    void displayError();
};

#endif // IMENU_H