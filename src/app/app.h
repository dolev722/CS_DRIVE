#ifndef APP_H
#define APP_H

#include "imenu.h"     // עבור המחלקה IMenu
#include "icommand.h"  // עבור הממשק ICommand
#include <map>
#include <string>
#include <vector>
#include <memory>      // עבור std::unique_ptr אם נשתמש בו ב-App

class App {
private:
    IMenu* menu; 
    //commands map
    std::map<std::string, ICommand*> commands;

public:
    //constructor
    App(IMenu* menu, std::map<std::string, ICommand*> commands);
    // start the running of the program
    void run();
};

#endif // APP_H