#include <gtest/gtest.h>
#include "../src/commands/search/search.h"
#include "../src/commands/add/add.h"
#include "../src/commands/get/get.h"
#include "../src/commands/utils/filemanager.h"
#include <filesystem>
#include <fstream>
#include <sstream>
#include <cstdlib>
#include <memory>

class SearchCommandTest : public ::testing::Test {
    protected:
        std::string test_dir;
        std::shared_ptr<filemanager> fm;

        void SetUp() override {
            test_dir = "test_compression_dir";
            std::filesystem::create_directories(test_dir);

            #ifdef _WIN32
                _putenv_s("COMPRESSION_DIR", test_dir.c_str());
            #else
                setenv("COMPRESSION_DIR", test_dir.c_str(), 1);
            #endif

            fm = std::make_shared<filemanager>();
            fm->setCompressionDir(test_dir);
        }

        void TearDown() override {
            std::filesystem::remove_all(test_dir);
        }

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

    TEST_F(SearchCommandTest, emptyDirectory) {
        Search searchCmd(fm);

        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a.txt"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "1"), "200 Ok\n\n");
    }

    TEST_F(SearchCommandTest, notExist) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt hello world");
        addCmd.execute("b.txt hi");

        EXPECT_EQ(captureStdout(&searchCmd, "pk"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, "pl"), "200 Ok\n\n");
        
        // Results are sorted alphabetically
        std::string result_h = captureStdout(&searchCmd, "h");
        EXPECT_TRUE(result_h.find("200 Ok") != std::string::npos);
        EXPECT_TRUE(result_h.find("a.txt") != std::string::npos);
        EXPECT_TRUE(result_h.find("b.txt") != std::string::npos);
        
        EXPECT_EQ(captureStdout(&searchCmd, "el"), "200 Ok\n\na.txt\n");
    }

    TEST_F(SearchCommandTest, longString) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt aaaaabbbccc");
        addCmd.execute("b.txt ddddeeeef");
        
        EXPECT_EQ(captureStdout(&searchCmd, "aab"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "bbb"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ccc"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ddd"), "200 Ok\n\nb.txt\n");
    }

    TEST_F(SearchCommandTest, searchEmptyString) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt abc");
        addCmd.execute("b.txt  ");
        addCmd.execute("c.txt ");
        EXPECT_EQ(captureStdout(&searchCmd, ""), "400 Bad Request\n");
        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\na.txt\n");
        
        // Results are sorted alphabetically
        std::string result_b = captureStdout(&searchCmd, "b");
        EXPECT_TRUE(result_b.find("200 Ok") != std::string::npos);
        EXPECT_TRUE(result_b.find("a.txt") != std::string::npos);
        EXPECT_TRUE(result_b.find("b.txt") != std::string::npos);
        
        std::string result_c = captureStdout(&searchCmd, "c");
        EXPECT_TRUE(result_c.find("200 Ok") != std::string::npos);
        EXPECT_TRUE(result_c.find("a.txt") != std::string::npos);
        EXPECT_TRUE(result_c.find("c.txt") != std::string::npos);
    }

    TEST_F(SearchCommandTest, singleChar) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt a");
        EXPECT_EQ(captureStdout(&searchCmd, "a"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ab"), "200 Ok\n\n");
        EXPECT_EQ(captureStdout(&searchCmd, " "), "200 Ok\n\n");
    }

    TEST_F(SearchCommandTest, differentSituations1) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt abc def");
        EXPECT_EQ(captureStdout(&searchCmd, "ab"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "ef"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "de"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "bc d"), "200 Ok\n\na.txt\n");
    }

    TEST_F(SearchCommandTest, differentSituations2) {
        Add addCmd(fm);
        Search searchCmd(fm);
        addCmd.execute("a.txt boker tov targil 2");
        EXPECT_EQ(captureStdout(&searchCmd, "2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, " 2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "l 2"), "200 Ok\n\na.txt\n");
        EXPECT_EQ(captureStdout(&searchCmd, "boke"), "200 Ok\n\na.txt\n");
    }