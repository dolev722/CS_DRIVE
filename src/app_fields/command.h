#ifndef COMMAND_H
#define COMMAND_H

/*
 * Interface for all three commands (add, get, search)
 * Each command will implement the execute method 
 */
class ICommand {
    public:
        virtual void execute() = 0;
        virtual ~ICommand() = default;
};

#endif // COMMAND_H