#ifndef DELETE_H
#define DELETE_H

#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include "../utils/filemanager.h"
#include <string>
#include <memory>

class Delete : public ICommand {
    private:
        StringWriter writer;
        std::shared_ptr<filemanager> fm;
        std::string filename;
    
    public:
        // Constructor accepting shared filemanager
        Delete(std::shared_ptr<filemanager> fm);

        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // DELETE_H