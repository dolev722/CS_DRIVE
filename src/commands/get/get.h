#ifndef GET_H
#define GET_H
#include "../../app_fields/command.h"
#include <string>
#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"


class Get : public ICommand {
    private:
        StringWriter writer;
        std::string filename;
        std::string getCompressionDir();
    
    public:
        Get() = default;
        Get(const std::string& filename);

        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // GET_H