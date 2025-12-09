#include <gtest/gtest.h>
#include "../src/commands/search/search.h"
#include "../src/commands/post/post.h"
#include "../src/commands/get/get.h"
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
    // 0 
    TEST_F(SearchCommandTest, emptyDirectory) {
        Post postCmd;
        Search searchCmd;

        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a.txt"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "1"), "200 Ok\n\n");
    }

    // 1 
    TEST_F(SearchCommandTest, notExist) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt hello world");
        postCmd.execute("b.txt hi");

        EXPECT_EQ(captureStdout(&searchCmd, "pk"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "pl"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "h"), "200 Ok\n\na.txt b.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "el"), "200 Ok\n\na.txt\n");
    }

    // 2
    TEST_F(SearchCommandTest, longString) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt aaaaabbbccc");
        postCmd.execute("b.txt ddddeeeef");
        
        EXPECT_EQ(captureStdout(&searchCmd, "aab"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "bbb"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ccc"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ddd"), "200 Ok\n\nb.txt\n");
    }

    // 4
    TEST_F(SearchCommandTest, searchEmptyString) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt abc");
        postCmd.execute("b.txt  ");
        postCmd.execute("c.txt ");
        EXPECT_EQ(captureStdout(&searchCmd, ""), "400 Bad Request\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "b"), "200 Ok\n\na.txt b.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "c"), "200 Ok\n\na.txt c.txt\n");
    }

    // 5
    TEST_F(SearchCommandTest, singleChar) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt a");
        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ab"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, " "), "200 Ok\n\n");
    }

    // 6
    TEST_F(SearchCommandTest, differentSituations1) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt abc def");
        EXPECT_EQ(captureStdout(&searchCmd, "ab"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ef"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "de"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "bc d"), "200 Ok\n\na.txt\n");
    }

    // 7
    TEST_F(SearchCommandTest, differentSituations2) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt boker tov targil 2");
        EXPECT_EQ(captureStdout(&searchCmd, "2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, " 2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "l 2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "boke"), "200 Ok\n\na.txt\n");
    }

    // 8
    TEST_F(SearchCommandTest, moreThenOneResult) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt abc def ghij");
        postCmd.execute("b.txt hi shalom");
        EXPECT_EQ(captureStdout(&searchCmd, "hi"), "200 Ok\n\na.txt b.txt\n");
        postCmd.execute("shalom.txt hi");
        EXPECT_EQ(captureStdout(&searchCmd, "alom"), "200 Ok\n\nb.txt shalom.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "hi"), "200 Ok\n\na.txt b.txt shalom.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a.txt"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, " "), "200 Ok\n\na.txt b.txt\n");
    }

    // 9
    TEST_F(SearchCommandTest, emptyFile) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt ");
        EXPECT_EQ(captureStdout(&searchCmd, "hi"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a.txt"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, ""), "400 Bad Request\n");
    }

    // 10
    TEST_F(SearchCommandTest, specialChar) {
        Post postCmd;
        Search searchCmd;
        postCmd.execute("a.txt a@bc");
        postCmd.execute("b.txt a.bc");
        EXPECT_EQ(captureStdout(&searchCmd, "a."), "200 Ok\n\na.txt b.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "@"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ab"), "200 Ok\n\n");
    }
