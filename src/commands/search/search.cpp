#include "search.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <filesystem>
#include <cstdlib>
#include <stdexcept>

Search::Search(const std::string& filecontext)
    : filecontext(filecontext) {
}
void execute() {
    std::cout << "applay search"<< std::endl; 
}