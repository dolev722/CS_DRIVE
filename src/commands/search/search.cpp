#include "search.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <filesystem>
#include <cstdlib>
#include <stdexcept>

namespace fs = std::filesystem;

Search::Search(const std::string& content_to_search)
    : content_to_search(content_to_search) {
}
void execute() {
    
}