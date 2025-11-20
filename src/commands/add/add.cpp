#include <cstdlib>

class Add : public ICommand {
    private:
        std::string filename;
        std::string content;
    
    public:
        Add(const std::string& filename, const std::string& text){
            this->filename = filename;
            this->content = text;
        }

        void execute() override;
}