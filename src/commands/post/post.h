#ifndef POST_H
#define POST_H
#include "IOutputWriter.h"
#include "StringWriter.h"
#include "SocketWriter.h"
#include "../../app_fields/command.h"
#include <string>
#include <memory>

class Post : public ICommand {
    private:
        StringWriter writer;
        std::string filename;
        std::string text;

        // compress text using RLE algorithm, single digit-letter pairs
        std::string compressRLE(const std::string& input);

        // get directory path from the environment variable COMPRESSION_DIR
        std::string getCompressionDir();
    
    public:
        Post() = default;
        // constructor, receives filename and text to be compressed
        Post(const std::string& filename, const std::string& text);

        // implement the execute method from ICommand for post command
        void execute(std::string rest_of_line) override;
        void execute(std::string rest_of_line, IOutputWriter& output_writer) override;
};

#endif // POST_H
