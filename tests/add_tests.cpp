#include <gtest/gtest.h>
#include "../src/commands/add/add.h"
#include "../src/commands/utils/filemanager.h"
#include <filesystem>
#include <fstream>
#include <sstream>
#include <cstdlib>
#include <memory>

class AddCommandTest : public ::testing::Test {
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

        std::string readFile(const std::string& filename) {
            std::string filepath = test_dir + "/" + filename;
            std::ifstream file(filepath);
            if(!file.is_open()) return "";
            return std::string((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
        }

        bool fileExists(const std::string& filename) {
            std::string filepath = test_dir + "/" + filename;
            return std::filesystem::exists(filepath);
        }
    };

    // Test 1
    TEST_F(AddCommandTest, CreateFile) {
        std::string filename = "test1.txt";
        Add addCmd(fm); 
        addCmd.execute("test1.txt hello world");

        EXPECT_TRUE(fileExists(filename));
        EXPECT_EQ(readFile(filename), "1h1e2l1o1 1w1o1r1l1d");
    }

    // Test 2
    TEST_F(AddCommandTest, CompressOneChar){
        std::string filename = "test2.txt";
        Add addCmd(fm);
        addCmd.execute("test2.txt a");

        EXPECT_EQ(readFile(filename), "1a");
    }

    // Test 3
    TEST_F(AddCommandTest, CompressMultiple) {
        std::string filename = "test3.txt";
        Add addCmd(fm);
        addCmd.execute("test3.txt aaa");

        EXPECT_EQ(readFile(filename), "3a");
    }

    // Test 4
    TEST_F(AddCommandTest, CompressMixedMultiple) {
        std::string filename = "test4.txt";
        Add addCmd(fm);
        addCmd.execute("test4.txt aaabbc");

        EXPECT_EQ(readFile(filename), "3a2b1c");
    }

    // Test 5
    TEST_F(AddCommandTest, CompressNoReps) {
        std::string filename = "test5.txt";
        Add addCmd(fm);
        addCmd.execute("test5.txt abcd");

        EXPECT_EQ(readFile(filename), "1a1b1c1d");
    }

    // Test 6
    TEST_F(AddCommandTest, CompressDoubleDigits) {
        std::string filename = "test6.txt";
        Add addCmd(fm);
        addCmd.execute("test6.txt aaaaaaaaaaa" );

        EXPECT_EQ(readFile(filename), "9a2a");
    }

    // Test 7
    TEST_F(AddCommandTest, CompressWhitespaces) {
        std::string filename = "test7.txt";
        Add addCmd(fm);
        addCmd.execute("test7.txt aa bb");

        EXPECT_EQ(readFile(filename), "2a1 2b");
    }

    // Test 8
    TEST_F(AddCommandTest, CompressSpecialChars) {
        std::string filename = "test8.txt";
        Add addCmd(fm); 
        addCmd.execute("test8.txt !!!@@@");

        EXPECT_EQ(readFile(filename), "3!3@");
    }

    // Test 9
    TEST_F(AddCommandTest, CompressEmptyString) {
        std::string filename = "test9.txt";
        Add addCmd(fm);
        addCmd.execute("test9.txt ");

        EXPECT_EQ(readFile(filename), "");
    }

    // Test 10
    TEST_F(AddCommandTest, NoOutputOnSuccess) {
        std::stringstream buffer;
        std::streambuf* old_cout = std::cout.rdbuf(buffer.rdbuf());

        Add addCmd(fm);
        addCmd.execute("test10.txt hello world");

        std::cout.rdbuf(old_cout);
        EXPECT_EQ(buffer.str(), "201 Created\n");
    }

    // Test 11
    TEST_F(AddCommandTest, CreatedInEnvDir) {
        std::string filename = "test11.txt";
        Add addCmd(fm);
        addCmd.execute("test11.txt hello world");

        EXPECT_TRUE(fileExists(filename));
        EXPECT_FALSE(std::filesystem::exists(filename)); 
    }

    // Test 12
    TEST_F(AddCommandTest, CreateMultipleFiles) {
        std::string filename1 = "test13a.txt";
        std::string filename2 = "test13b.txt";

        Add addCmd1(fm);
        addCmd1.execute("test13a.txt aaa");

        Add addCmd2(fm);
        addCmd2.execute("test13b.txt bbbbb");

        EXPECT_TRUE(fileExists(filename1));
        EXPECT_EQ(readFile(filename1), "3a");

        EXPECT_TRUE(fileExists(filename2));
        EXPECT_EQ(readFile(filename2), "5b");
    }

    // Test 13
    TEST_F(AddCommandTest, NumericInput) {
        std::string filename = "test14.txt";
        Add addCmd(fm);
        addCmd.execute("test14.txt 111222333");

        EXPECT_EQ(readFile(filename), "313233");
    }

    // Test 14
    TEST_F(AddCommandTest, CompressLongInput) {
        std::string filename = "test15.txt";
        Add addCmd(fm);
        addCmd.execute("test15.txt aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");

        EXPECT_EQ(readFile(filename), "9a9a9a9a9a9a9a9a9a9a");
    }