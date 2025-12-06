#include "../../app_fields/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"


class Search :public ICommand{
    private:
        std::unique_ptr<IOutputWriter> writer;
        std::string filecontext;
        std::string getCompressionDir();
        std::string readFile(const std::string& filename);

    public:
        Search(const std::string& filecontext);
        Search();
        void execute(std::string rest_of_line) override;
    
};
#endif // SEARCH_H