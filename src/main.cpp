#include "app.h"       
#include "imenu.h"     
#include "icommand.h"  
#include "add.h"       
#include "get.h"      
#include "search.h"    
#include <iostream>
#include <map>
#include <string>
#include <memory>
ֿ
int main() {
    map<string, ICommand*> commands;
    //"add", "search" is the expected input of the user for this command
    ICommand* add = new Add();
    commands["add"] = add;
    ICommand* search = new Search();
    commands["search"] = search;
    IMenu menu;
    App app(&menu, commands);
    app.run();
    delete add;
    delete search;

}

