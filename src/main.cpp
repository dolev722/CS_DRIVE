#include "app.h"       
#include "IMenu.h"     
#include "command.h"  
#include "commands/add/add.h"
#include "commands/get/get.h"      
#include "commands/search/search.h" 
#include "commands/delete/delete.h"
#include "commands/utils/filemanager.h"
#include <iostream>
#include <map>
#include <string>
#include <memory>

int main() {
    // Initialize the shared filemanager instance to ensure a single mutex for all threads
    std::shared_ptr<filemanager> fm = std::make_shared<filemanager>();

    std::map<std::string, ICommand*> commands;

    // Inject the shared filemanager into every command
    // This ensures all commands share the same lock
    commands["post"] = new Add(fm);
    commands["search"] = new Search(fm);
    commands["get"] = new Get(fm);
    commands["delete"] = new Delete(fm);
    
    IMenu menu;
    App app(&menu, commands);
    app.run();

    // Clean up memory
    for (auto& pair : commands) {
        delete pair.second;
    }
}
