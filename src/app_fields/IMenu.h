#ifndef IMENU_H
#define IMENU_H
#include <string>
#include <vector>
#include <memory>
#include <iostream>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"

// Responsible for managing interaction with the user (displaying a menu, receiving input).
class IMenu {
private:
    // print the menu, const because it dosent change the class
    void displayMenu() const;

public:
    //defultive constructor
    IMenu() = default; 
    // read input from the user and return it 
    std::string nextCommand();
    StringWriter writer;
    //what to do in case of error, get string to display
    void displayError(const std::string& message) const;
};
#endif // IMENU_H