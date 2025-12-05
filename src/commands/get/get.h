#ifndef GET_H
#define GET_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include <string>

class Get : public ICommand {
    private:
        IOutputWriter writer;
        std::string filename;
        std::string getCompressionDir();
    
    public:
        Get();
        Get(const std::string& filename);

        void execute(std::string rest_of_line) override;
};

#endif // GET_H