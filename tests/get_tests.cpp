#include <gtest/gtest.h>
#include <fstream>
#include <filesystem>
#include <sstream>
#include <cstdlib>
#include <iostream>
#include <string>

#include "../src/commands/get/get.h"

namespace fs = std::filesystem;

class GetCommandTest : public ::testing::Test {
protected:
    std::string test_dir;

    // Runs before each test to set up the environment
    void SetUp() override {
        test_dir = "test_get_dir";
        fs::create_directories(test_dir);

        // Set COMPRESSION_DIR env variable
        #ifdef _WIN32
            _putenv_s("COMPRESSION_DIR", test_dir.c_str());
        #else
            setenv("COMPRESSION_DIR", test_dir.c_str(), 1);
        #endif
    }

    // Runs after each test to clean up
    void TearDown() override {
        fs::remove_all(test_dir);
    }

    // Helper to create a file with RLE content for testing
    void createCompressedFile(const std::string& filename, const std::string& content) {
        std::ofstream outfile(test_dir + "/" + filename);
        outfile << content;
        outfile.close();
    }

    // Helper to redirect stdout and capture command output
    std::string captureStdout(Get* command, std::string args) {
        std::streambuf* original_cout_buffer = std::cout.rdbuf(); 
        std::stringstream captured_output; 
        std::cout.rdbuf(captured_output.rdbuf()); 
        
        try {
            command->execute(args); 
        } catch (...) {
            // Restore stdout buffer before re-throwing
            std::cout.rdbuf(original_cout_buffer);
            throw; 
        }
        
        std::cout.rdbuf(original_cout_buffer); 
        return captured_output.str();
    }
};

// Test 1
TEST_F(GetCommandTest, Test1) {
    std::string filename = "test1.txt";
    createCompressedFile(filename, "3a");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\naaa\n"); 
}

// Test 2
TEST_F(GetCommandTest, Test2) {
    std::string filename = "test2.txt";
    createCompressedFile(filename, "3a2b1c");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\naaabbc\n"); 
}

// Test 3
TEST_F(GetCommandTest, Test3) {
    std::string filename = "test3.txt";
    createCompressedFile(filename, "9a2a");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\naaaaaaaaaaa\n"); 
}

// Test 4
TEST_F(GetCommandTest, Test4) {
    std::string filename = "test4.txt";
    createCompressedFile(filename, "2a1 2b");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\naa bb\n"); 
}

// Test 5
TEST_F(GetCommandTest, Test5) {
    std::string filename = "test5.txt";
    createCompressedFile(filename, "313233");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\n111222333\n"); 
}

// Test 6
TEST_F(GetCommandTest, Test6) {
    std::string filename = "test6.txt";
    createCompressedFile(filename, "");

    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, filename), "200 Ok\n\n"); 
}

// Test 7
TEST_F(GetCommandTest, Test7) {
    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, "non_existent_file.txt"), "404 Not Found\n"); 
}

// Test 8
TEST_F(GetCommandTest, Test8) {
    Get getCmd;
    EXPECT_EQ(captureStdout(&getCmd, ""), "400 Bad Request\n"); 
}

