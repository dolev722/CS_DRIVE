#include "app.h"       
#include "IMenu.h"     
#include "command.h"  
#include "add.h"       
#include "get.h"      
#include "search.h" 
#include "delete.h"
#include <iostream>
#include <map>
#include <string>
#include <memory>

int main() {
    std::map<std::string, ICommand*> commands;
    //"add", "search" "get" is the expected input of the user for this command
    ICommand* add = new Add();
    commands["post"] = add;
    ICommand* search = new Search();
    commands["search"] = search;
    ICommand* get = new Get();
    commands["get"] = get;
    ICommand* deleteCmd = new Delete();
    commands["delete"] = deleteCmd;
    IMenu menu;
    App app(&menu, commands);
    app.run();
    //delete add;
    delete search;
}

