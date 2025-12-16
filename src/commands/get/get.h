#ifndef GET_H
#define GET_H

#include "../../app_fields/command.h"
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../utils/filemanager.h"
#include <string>
#include <memory>

class Get : public ICommand {
    private:
        StringWriter writer;
        std::shared_ptr<filemanager> fm;
        std::string filename;
    
    public:
        Get(std::shared_ptr<filemanager> fm);

        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // GET_H