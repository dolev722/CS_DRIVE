#include <gtest/gtest.h>
#include "../src/commands/add/add.h"
#include <filesystem>
#include <fstream>
#include <sstream>
#include <cstdlib>

// test helper class
// helps with setup and cleanup code for all tests in this file
class AddCommandTest : public ::testing::Test {
    protected:
        // this directory is going to have all the test files while testing
        std::string test_dir;

        // setup - runs before each test. creates temp dir for test files and sets env variable
        void SetUp() override {
            test_dir = "test_compression_dir";

            // create testing directory
            std::filesystem::create_directories(test_dir);

            // set environment variable - making it work for both windows and unix for convenience
            #ifdef _WIN32
                _putenv_s("COMPRESSION_DIR", test_dir.c_str());
            #else
                setenv("COMPRESSION_DIR", test_dir.c_str(), 1);
            #endif
        }

        // cleanup - runs after each test. removes test directory and files in it for cleanup
        void CleanUp() override {
            std::filesystem::remove_all(test_dir);
        }

        // readFile - reads contents of file and returns it as a string
        std::string readFile(const std::string& filename) {
            std::string filepath = test_dir + "/" + filename;
            std::ifstream file(filepath);

            // if file doesnt exist, return empty string
            if(!file.is_open()) {
                return "";
            }

            // read file contents
            return std::string((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
        }

        // fileExists - checks if file exists in the test dir
        bool fileExists(const std::string& filename) {
            std::string filepath = test_dir + "/" + filename;
            return std::filesystem::exists(filepath);
        }
    };