#include "../../interfaces/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H

class Search :public ICommand{
    private:
        std::string filecontext;
    public:
        Search(std::string filecontext);
        void execute() override;
    
};
#endif // SEARCH_H