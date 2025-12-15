#include <gtest/gtest.h>
#include "../src/commands/utils/filemanager.h"
#include <filesystem>
#include <fstream>
#include <thread>
#include <vector>

namespace fs = std::filesystem;

class filemanagerTest : public ::testing::Test {
protected:
    std::string test_dir = "test_env_exec";
    std::shared_ptr<filemanager> fm;

    void SetUp() override {
        if (fs::exists(test_dir)) fs::remove_all(test_dir);
        fs::create_directory(test_dir);
        fm = std::make_shared<filemanager>();
        fm->setCompressionDir(test_dir);
    }

    void TearDown() override {
        if (fs::exists(test_dir)) fs::remove_all(test_dir);
    }
};

TEST_F(filemanagerTest, WriteFileSuccessfully) {
    EXPECT_TRUE(fm->writeFile("test.txt", "content"));
    EXPECT_TRUE(fs::exists(test_dir + "/test.txt"));
}

TEST_F(filemanagerTest, WriteFailIfExists) {
    fm->writeFile("test.txt", "data");
    EXPECT_FALSE(fm->writeFile("test.txt", "new_data"));
}

TEST_F(filemanagerTest, ReadFileSuccessfully) {
    fm->writeFile("read.txt", "content");
    std::string output;
    EXPECT_TRUE(fm->readFile("read.txt", output));
    EXPECT_EQ(output, "content");
}

TEST_F(filemanagerTest, DeleteFileSuccessfully) {
    fm->writeFile("del.txt", "data");
    EXPECT_TRUE(fm->deleteFile("del.txt"));
    EXPECT_FALSE(fs::exists(test_dir + "/del.txt"));
}

// Thread Safety Test
TEST_F(filemanagerTest, ConcurrencyStressTest) {
    int num_threads = 20;
    std::vector<std::thread> threads;
    for (int i = 0; i < num_threads; ++i) {
        threads.emplace_back([this, i]() {
            fm->writeFile("file_" + std::to_string(i) + ".txt", "data");
        });
    }
    for (auto& t : threads) t.join();
    
    int count = 0;
    for (const auto& entry : fs::directory_iterator(test_dir)) count++;
    EXPECT_EQ(count, num_threads);
}