#include "../../app_fields/command.h"
#include <string>
#ifndef SEARCH_H
#define SEARCH_H

#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"


class Search :public ICommand{
    private:
        StringWriter writer;
        std::string filecontext;
        std::string getCompressionDir();
        std::string readFile(const std::string& filename);

    public:
        Search(const std::string& filecontext);
        Search() = default;
        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
    
};
#endif // SEARCH_H