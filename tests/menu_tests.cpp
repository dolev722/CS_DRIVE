#include <gtest/gtest.h>
#include "../src/app_fields/IMenu.h"
#include <sstream>
#include <iostream>

class MenuTest : public ::testing::Test {
protected:
    IMenu menu;
    std::streambuf* original_cin;
    std::streambuf* original_cout;
    std::stringstream test_input;
    std::stringstream test_output;

    void SetUp() override {
        // Redirect cin and cout for testing
        original_cin = std::cin.rdbuf();
        original_cout = std::cout.rdbuf();
        std::cin.rdbuf(test_input.rdbuf());
        std::cout.rdbuf(test_output.rdbuf());
    }

    void TearDown() override {
        // Restore original cin and cout
        std::cin.rdbuf(original_cin);
        std::cout.rdbuf(original_cout);
    }

    void setInput(const std::string& input) {
        test_input.str(input);
        test_input.clear();
    }

    std::string getOutput() {
        return test_output.str();
    }
};

// Test that nextCommand returns user input correctly
TEST_F(MenuTest, NextCommandReturnsInput) {
    setInput("post");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "post");
}

// Test with different command
TEST_F(MenuTest, NextCommandReturnsGet) {
    setInput("get");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "get");
}

// Test with search command
TEST_F(MenuTest, NextCommandReturnsSearch) {
    setInput("search");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "search");
}

// Test with exit command
TEST_F(MenuTest, NextCommandReturnsExit) {
    setInput("exit");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "exit");
}

// Test displayError doesn't crash
TEST_F(MenuTest, DisplayErrorDoesntCrash) {
    EXPECT_NO_THROW(menu.displayError("Test error message"));
}

// Test displayError with empty message
TEST_F(MenuTest, DisplayErrorEmptyMessage) {
    EXPECT_NO_THROW(menu.displayError(""));
}

// Test displayError with long message
TEST_F(MenuTest, DisplayErrorLongMessage) {
    std::string longMessage = "This is a very long error message that contains many words and characters to test the display error functionality";
    EXPECT_NO_THROW(menu.displayError(longMessage));
}

// Test multiple consecutive commands
TEST_F(MenuTest, MultipleCommands) {
    setInput("post\nget\nsearch");
    
    EXPECT_EQ(menu.nextCommand(), "post");
    EXPECT_EQ(menu.nextCommand(), "get");
    EXPECT_EQ(menu.nextCommand(), "search");
}

// Test command with whitespace
TEST_F(MenuTest, CommandWithWhitespace) {
    setInput("  post  ");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "post");
}

// Test single character command
TEST_F(MenuTest, SingleCharCommand) {
    setInput("a");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "a");
}

// Test default constructor works
TEST_F(MenuTest, DefaultConstructor) {
    IMenu testMenu;
    EXPECT_NO_THROW(testMenu.displayError("test"));
}
