#ifndef ADD_H
#define ADD_H

#include "../../app_fields/command.h"
#include <string>

class Add : public ICommand {
    private:
        std::string filename;
        std::string text;

        // compress text using RLE algorithm, single digit-letter pairs
        std::string compressRLE(const std::string& input);

        // get directory path from the environment variable COMPRESSION_DIR
        std::string getCompressionDir();
    
    public:
        // constructor, receives filename and text to be compressed
        Add(const std::string& filename, const std::string& text);

        // implement the execute method from ICommand for add command
        void execute() override;
};

#endif // ADD_H