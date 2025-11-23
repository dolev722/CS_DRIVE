#include "app.h"
#include "imenu.h"
#include "icommand.h"
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
#include <map>
class App {
    private:
        IMenu* menu;
        map<string, ICommand*> commands;
    
    public:
        App(IMenu* menu, map<string, ICommand*> commands) : menu(menu), commands(commands) {}

        void run() {
            while (true) {
                std::vector<std::string> task = menu->nextCommand();

                try {
                    commands[task]->execute();
                }
                // if there is any type of exeption
                catch(...){
                    menu->displayError("sorry, can't do it");
                }
            }
        }
}