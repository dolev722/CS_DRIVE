#include <gtest/gtest.h>
#include "../src/commands/search/search.h"
#include "../src/commands/add/add.h"
#include <filesystem>
#include <fstream>
#include <sstream>
#include <cstdlib>

class SearchCommandTest : public ::testing::Test {
    protected:
        // this directory is going to have all the test files while testing
        std::string test_dir;

        // runs before each test. creates temp dir for test files and sets env variable
        void SetUp() override {
            test_dir = "test_compression_dir";

            // create testing directory
            std::filesystem::create_directories(test_dir);

            #ifdef _WIN32
                _putenv_s("COMPRESSION_DIR", test_dir.c_str());
            #else
                setenv("COMPRESSION_DIR", test_dir.c_str(), 1);
            #endif
        }

        // runs after each test. removes test directory and files in it for cleanup
        void TearDown() override {
            std::filesystem::remove_all(test_dir);
        }

        // fileExists - checks if file exists in the test dir
        bool fileExists(const std::string& filename) {
            std::string filepath = test_dir + "/" + filename;
            return std::filesystem::exists(filepath);
        }

        //this function running the function capture it into the variable
        std::string captureStdout(Search* command, std::string context) {
            std::streambuf* original_cout_buffer = std::cout.rdbuf(); 
            std::stringstream captured_output; 
            std::cout.rdbuf(captured_output.rdbuf()); 
            try {
                command->execute(context); 
            } catch (...) {
                std::cout.rdbuf(original_cout_buffer);
                throw; 
            }
            std::cout.rdbuf(original_cout_buffer); 
            return captured_output.str();
        }
    };

    TEST_F(SearchCommandTest, CreateFile) {
        // execute add command
        Add addCmd;
        addCmd.execute("a.txt hello world");
        Search searchCmd;
        std::string list = captureStdout(&searchCmd, "hello");
        EXPECT_EQ(list, "a.txt");
    }