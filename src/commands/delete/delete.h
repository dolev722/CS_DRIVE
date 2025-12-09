#ifndef DELETE_H
#define DELETE_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include <string>
#include <memory>


class Delete : public ICommand {
    private:
        StringWriter writer;
        std::string filename;
        std::string getCompressionDir();
    
    public:
        Delete() = default;
        Delete(const std::string& filename);

        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // DELETE_H