#ifndef COMMAND_H
#define COMMAND_H
#include <string>

// forward declaration
class IOutputWriter;

/*
 * Interface for all three commands (post, get, search)
 * Each command will implement the execute method 
 */
class ICommand {
    public:
        virtual void execute(std::string rest_of_line) = 0;
        virtual void execute(std::string rest_of_line, IOutputWriter& writer) = 0;
        virtual ~ICommand() = default;
};

#endif // COMMAND_H