#ifndef IMENU_H
#define IMENU_H

#include <string>
#include <vector>
#include <iostream>

// Responsible for managing interaction with the user (displaying a menu, receiving input).
class IMenu {
private:
    // print the menu, const because it dosent change the class
    void displayMenu() const;

public:
    //defultive constructor
    IMenu() = default; 
    // read input from the user
    std::vector<std::string> nextCommand();
    //what to do in case of error, get string to display
    void IMenu::displayError(const std::string& message) const;
}
#endif // IMENU_H