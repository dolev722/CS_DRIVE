#include "../../interfaces/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H

class Search :public ICommand{
    public:
    Search() = default;
    void execute() override;
    
};
#endif // SEARCH_H