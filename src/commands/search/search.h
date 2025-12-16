#ifndef SEARCH_H
#define SEARCH_H

#include "../../app_fields/command.h"
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../utils/filemanager.h"
#include <string>
#include <memory>
#include <vector>

class Search : public ICommand {
    private:
        StringWriter writer;
        std::shared_ptr<filemanager> fm;

    public:
        // Constructor accepts shared filemanager
        Search(std::shared_ptr<filemanager> fm);
        
        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // SEARCH_H