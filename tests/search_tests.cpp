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
    TEST_F(AddCommandTest, CreateFile) {
        std::string filename = "test1.txt";
        std::string text = "hello world";

        // execute add command
        Add addCmd();
        addCmd.execute("a.txt hello world");

        // verify file was created successfully
        EXPECT_TRUE(fileExists(filename));
        EXPECT_EQ(readFile(filename), "1h1e2l1o1 1w1o1r1l1d");
    }