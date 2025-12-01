#include "app.h"
#include "IMenu.h"
#include "command.h"
#include <iostream>
#include <stdexcept>
#include <sstream>
#include <vector>
#include <string>
#include <map>
App::App(IMenu* menu, std::map<std::string, ICommand*> commands) : menu(menu), commands(commands) {}

void App::run() {
    while (true) {
        std::string task = menu->nextCommand();
        if (commands.count(task)) {
            try {
                std::string rest_of_line;
                std::cin.ignore(1);
                std::getline(std::cin, rest_of_line);
            commands[task]->execute(rest_of_line);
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