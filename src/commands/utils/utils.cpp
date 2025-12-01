#include "utils.h"

std::string decompress(const std::string& input) {
    if (input.empty()) return "";

    std::string result = "";
    
    // iterate over pairs (count, char)
    for (size_t i = 0; i < input.length(); i += 2) {
        if (i + 1 >= input.length()) break; 

        char countChar = input[i];
        char valueChar = input[i+1];

        // char to int
        int count = countChar - '0'; 

        if (count > 0) {
            result.append(count, valueChar);
        }
    }
    return result;
}