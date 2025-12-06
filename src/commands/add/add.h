#ifndef ADD_H
#define ADD_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include <string>
#include <memory>
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"


class Add : public ICommand {
    private:
        std::unique_ptr<IOutputWriter> writer;
        std::string filename;
        std::string text;

        // compress text using RLE algorithm, single digit-letter pairs
        std::string compressRLE(const std::string& input);

        // get directory path from the environment variable COMPRESSION_DIR
        std::string getCompressionDir();
    
    public:
        Add();
        // constructor, receives filename and text to be compressed
        Add(const std::string& filename, const std::string& text);

        // implement the execute method from ICommand for add command
        void execute(std::string rest_of_line) override;
};

#endif // ADD_H