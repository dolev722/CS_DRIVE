#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <sstream>
#include <cstdlib>
#include <memory>
#include "../src/commands/delete/delete.h"
#include "../src/commands/add/add.h"    
#include "../src/commands/utils/filemanager.h"

class DeleteCommandTest : public ::testing::Test {
protected:
    std::string test_dir;
    std::shared_ptr<filemanager> fm;

    void SetUp() override {
        test_dir = "test_delete_dir";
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

    bool fileExists(const std::string& filename) {
        std::string path = test_dir + "/" + filename;
        return std::filesystem::exists(path);
    }

    void createFile(const std::string& filename, const std::string& data) {
        std::string path = test_dir + "/" + filename;
        std::ofstream(path) << data;
    }
};

// Test 1
TEST_F(DeleteCommandTest, DeleteExistingFile) {
    createFile("a.txt", "hello");
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("a.txt");
    
    std::cout.rdbuf(old);
    EXPECT_FALSE(fileExists("a.txt"));
    EXPECT_EQ(buffer.str(), "204 No Content\n");
}

// Test 2
TEST_F(DeleteCommandTest, EmptyFilenameBadRequest) {
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("");
    
    std::cout.rdbuf(old);
    EXPECT_EQ(buffer.str(), "400 Bad Request\n");
}

// Test 3
TEST_F(DeleteCommandTest, OnlySpacesBadRequest) {
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("   ");
    
    std::cout.rdbuf(old);
    EXPECT_EQ(buffer.str(), "400 Bad Request\n");
}

// Test 4
TEST_F(DeleteCommandTest, TooManyArgumentsBadRequest) {
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("a.txt b.txt c.txt");
    
    std::cout.rdbuf(old);
    EXPECT_EQ(buffer.str(), "400 Bad Request\n");
}

// Test 5
TEST_F(DeleteCommandTest, DeleteNonExistingFile) {
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("ghost.txt");
    
    std::cout.rdbuf(old);
    EXPECT_EQ(buffer.str(), "404 Not Found\n");
}

// Test 6
TEST_F(DeleteCommandTest, DeleteOneKeepsOthers) {
    createFile("a.txt", "aaa");
    createFile("b.txt", "bbb");
    createFile("c.txt", "ccc");
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("b.txt");
    
    std::cout.rdbuf(old);
    EXPECT_FALSE(fileExists("b.txt"));
    EXPECT_TRUE(fileExists("a.txt"));
    EXPECT_TRUE(fileExists("c.txt"));
    EXPECT_EQ(buffer.str(), "204 No Content\n");
}

// Test 7
TEST_F(DeleteCommandTest, DeleteFromEnvDirectory) {
    createFile("z.txt", "aaa");
    Delete delCmd(fm);
    std::stringstream buffer;
    std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());
    
    delCmd.execute("z.txt");
    
    std::cout.rdbuf(old);
    EXPECT_FALSE(fileExists("z.txt"));
    EXPECT_EQ(buffer.str(), "204 No Content\n");
    EXPECT_FALSE(std::filesystem::exists("z.txt"));
}

// Test 8
TEST_F(DeleteCommandTest, DeleteTwice) {
    createFile("hello.txt", "hi");
    Delete delCmd(fm);
    
    std::stringstream buf1;
    std::streambuf* old1 = std::cout.rdbuf(buf1.rdbuf());
    delCmd.execute("hello.txt");
    std::cout.rdbuf(old1);
    EXPECT_EQ(buf1.str(), "204 No Content\n");
    EXPECT_FALSE(fileExists("hello.txt"));
    
    std::stringstream buf2;
    std::streambuf* old2 = std::cout.rdbuf(buf2.rdbuf());
    delCmd.execute("hello.txt");
    std::cout.rdbuf(old2);
    EXPECT_EQ(buf2.str(), "404 Not Found\n");
}