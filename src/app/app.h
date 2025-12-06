#ifndef APP_H
#define APP_H
#include "IMenu.h"     
#include "command.h" 
#include <map>
#include <string>
#include <vector>
#include <memory>    

class App {
private:
    IMenu* menu; 
    //commands map
    std::map<std::string, ICommand*> commands;

public:
    //constructor
    App(IMenu* menu, std::map<std::string, ICommand*> commands);
    // start the running of the program
    std::string toLower(const std::string& s);
    void run();
};

#endif // APP_H