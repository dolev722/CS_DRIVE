#include "app.h"
#include "IMenu.h"
#include "command.h"
#include <iostream>
#include <stdexcept>
#include <sstream>
#include <vector>
#include <memory>
#include <string>
#include <map>
#include <algorithm>

App::App(IMenu* menu, std::map<std::string, ICommand*> commands) : menu(menu), commands(commands) {}

std::string App::toLower(const std::string& s) {
    std::string result = s;
    std::transform(result.begin(), result.end(), result.begin(),
                   [](unsigned char c){ return std::tolower(c); });
    return result;
}

void App::run() {
    while (true) {
        std::string cmd = menu->nextCommand();
        std::string task = toLower(cmd);
        if (commands.count(task)) {
            try {
                std::string rest_of_line;
                rest_of_line = menu->writer.readLine(true);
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