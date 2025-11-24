#include "app.h"
#include "IMenu.h"
#include "command.h"
#include <iostream>
#include <stdexcept>
#include <vector>
#include <string>
#include <map>
App::App(IMenu* menu, std::map<std::string, ICommand*> commands) : menu(menu), commands(commands) {}

void App::run() {
    while (true) {
        std::string task = menu->nextCommand();
        if (commands.count(task)) {
            try {
            commands[task]->execute();
        }
        // if there is any type of exeption
        catch(...){
            menu->displayError("sorry, can't do it");
            }
        }
        else {
            menu->displayError("sorry, command '" + task + "' not recognized.");
        }

        
    }
}