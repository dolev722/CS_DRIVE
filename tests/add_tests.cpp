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

        // runs before each test. creates temp dir for test files and sets env variable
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

    // test - file is added successfully
    TEST_F(AddCommandTest, CreateFile) {
        std::string filename = "test1.txt";
        std::string text = "hello world";

        // execute add command
        Add addCmd;
        addCmd.execute("test1.txt hello world");

        // verify file was created successfully
        EXPECT_TRUE(fileExists(filename));
        EXPECT_EQ(readFile(filename), "1h1e2l1o1 1w1o1r1l1d");
    }

    // tests- RLE compression
    // test - compress one character
    TEST_F(AddCommandTest, CompressOneChar){
        std::string filename = "test2.txt";
        std::string text = "a";

        // execute add command
        Add addCmd;
        addCmd.execute("test2.txt a");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "1a")
            << "for the input 'a' the expected output would be '1a'";
    }

    // test - compress multiple
    TEST_F(AddCommandTest, CompressMultiple) {
        std::string filename = "test3.txt";
        std:: string text = "aaa";

        Add addCmd;
        addCmd.execute("test3.txt aaa");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "3a")
            << "for the input 'aaa' the expected output would be '3a'";
    }

    // test - compress mixed multiple
    TEST_F(AddCommandTest, CompressMixedMultiple) {
        std::string filename = "test4.txt";
        std::string text = "aaabbc";

        Add addCmd;
        addCmd.execute("test4.txt aaabbc");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "3a2b1c")
            << "for the input 'aaabbc' the expected output would be '3a2b1c'";
    }

    // test - compress without repeats
    TEST_F(AddCommandTest, CompressNoReps) {
        std::string filename = "test5.txt";
        std::string text = "abcd";

        Add addCmd;
        addCmd.execute("test5.txt abcd");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "1a1b1c1d")
            << "for the input 'abcd' the expected output would be '1a1b1c1d'";
    }

    // test - compress multi more than 9 reps
    // handling - single digit-letter pairs to help deal with possible ascii input that's not just letters
    TEST_F(AddCommandTest, CompressDoubleDigits) {
        std::string filename = "test6.txt";
        std::string text = "aaaaaaaaaaa"; // 11 a

        Add addCmd;
        addCmd.execute("test6.txt aaaaaaaaaaa" );

        std::string content = readFile(filename);
        EXPECT_EQ(content, "9a2a")
            << "for the input 'aaaaaaaaaaa' the expected output would be '9a2a'";
    }

    // test - compress whitespaces
    TEST_F(AddCommandTest, CompressWhitespaces) {
        std::string filename = "test7.txt";
        std::string text = "aa bb";

        Add addCmd;
        addCmd.execute("test7.txt aa bb");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "2a1 2b")
            << "for the input 'aa bb' the expected output would be '2a1 2b' - treat space as a normal character";
    }

    // test - compress special characters
    TEST_F(AddCommandTest, CompressSpecialChars) {
        std::string filename = "test8.txt";
        std::string text = "!!!@@@";

        Add addCmd(filename, text);
        addCmd.execute("test8.txt !!!@@@");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "3!3@")
            << "for the input '!!!@@@' the expected output would be '3!3@' - treat special characters as normal characters";
    }

    // test - empty string
    TEST_F(AddCommandTest, CompressEmptyString) {
        std::string filename = "test9.txt";
        std::string text = "";

        Add addCmd;
        addCmd.execute("test9.txt ");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "")
            << "empty input = empty file";
    }

    // test - behaviors
    // testing that add doesn't do outputs on success
    TEST_F(AddCommandTest, NoOutputOnSuccess) {
        std::string filename = "test10.txt";
        std::string text = "hello world";

        // redirect stdout to a stringstream to capture output
        std::stringstream buffer;
        std::streambuf* old_cout = std::cout.rdbuf(buffer.rdbuf());

        Add addCmd;
        addCmd.execute("test10.txt hello world");

        // restore original cout buffer
        std::cout.rdbuf(old_cout);

        // check that there was no output
        EXPECT_EQ(buffer.str(), "")
            << "add should not produce any output on successful execution";
    }

    // test - when creating file, it's created in the director from the environment variable
    TEST_F(AddCommandTest, CreatedInEnvDir) {
        std::string filename = "test11.txt";
        std::string text = "hello world";

        Add addCmd;
        addCmd.execute("test11.txt hello world");

        // check that file exists in the test directory set by the env variable
        EXPECT_TRUE(fileExists(filename))
            << "file should be created in the directory specified by COMPRESSION_DIR environment variable";
        
        EXPECT_FALSE(std::filesystem::exists(filename))
            << "file should not be created in the current working directory";
    }

    // test - overwriting
    TEST_F(AddCommandTest, OverwriteFile) {
        std::string filename = "test12.txt";
        std::string initial_text = "aaaa";
        std::string new_text = "bbbbb";

        // create initial file
        Add addCmd1;
        addCmd1.execute("test12.txt aaaa");

        // overwrite with new content
        Add addCmd2;
        addCmd2.execute("test12.txt bbbbb");

        // verify file content is updated
        std::string content = readFile(filename);
        EXPECT_EQ(content, "5b")
            << "the 2nd add was supposed to overwrite the file to have the new output";
    }

    // test - create multiple files
    TEST_F(AddCommandTest, CreateMultipleFiles) {
        std::string filename1 = "test13a.txt";
        std::string text1 = "aaa";
        std::string filename2 = "test13b.txt";
        std::string text2 = "bbbbb";

        // create first file
        Add addCmd1;
        addCmd1.execute("test13a.txt aaa");

        // create second file
        Add addCmd2;
        addCmd2.execute("test13b.txt bbbbb");

        // verify both files exist with correct content
        EXPECT_TRUE(fileExists(filename1));
        EXPECT_EQ(readFile(filename1), "3a");

        EXPECT_TRUE(fileExists(filename2));
        EXPECT_EQ(readFile(filename2), "5b");
    }

    // test - numeric input
    TEST_F(AddCommandTest, NumericInput) {
        std::string filename = "test14.txt";
        std::string text = "111222333";

        Add addCmd;
        addCmd.execute("test14.txt 111222333");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "313233")
            << "for the input '111222333' the expected output would be '313233'";
    }

    // test - compress long input
    TEST_F(AddCommandTest, CompressLongInput) {
        std::string filename = "test15.txt";
        std::string text(90, 'a'); // 90 'a' characters

        Add addCmd;
        addCmd.execute("test15.txt aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");

        std::string content = readFile(filename);
        EXPECT_EQ(content, "9a9a9a9a9a9a9a9a9a9a")
            << "for the input of 90 'a's the expected output would be '9a' repeated 10 times";
    }