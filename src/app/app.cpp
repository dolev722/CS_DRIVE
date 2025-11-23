class App {
    private:
        IMenu* menu;
        map<string, ICommand*> commands;
    
    public:
        App(IMenu* menu, map<string, ICommand*> commands) : menu(menu), commands(commands) {}

        void run() {
            while (true) {
                int task = menu->nextCommand();

                try {
                    commands[task]->execute();
                }
                // if there is any type of exeption
                catch(...){
                    menu->displayError();
                }
            }
        }
}