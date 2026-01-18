#ifndef ADD_H
#define ADD_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include "../utils/filemanager.h"
#include <string>
#include <memory>

class Add : public ICommand {
    private:
        StringWriter writer;
        std::shared_ptr<filemanager> fm;

        // decode base64 encoded content
        std::string decodeBase64(const std::string& encoded);
        
        // compress text using RLE algorithm, single digit-letter pairs
        std::string compressRLE(const std::string& input);
    
    public:
        // constructor, receives shared file manager for thread safety
        Add(std::shared_ptr<filemanager> fm);

        // implement the execute method from ICommand for add command
        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // ADD_H
