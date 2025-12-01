#include "../../app_fields/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H

class Search :public ICommand{
    private:
        std::string filecontext;
        std::string getCompressionDir();
        std::string readFile(const std::string& filename);

    public:
        Search(const std::string& filecontext);
        Search() = default;
        void execute(std::string rest_of_line) override;
    
};
#include "../../app_fields/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H

class Search :public ICommand{
    private:
        std::string filecontext;
        std::string getCompressionDir();
        std::string readFile(const std::string& filename);
        std::string decompress(std::string text);

    public:
        Search(const std::string& filecontext);
        Search() = default;
        void execute(std::string rest_of_line) override;
    
};
#endif // SEARCH_H