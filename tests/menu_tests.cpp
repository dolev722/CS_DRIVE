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
        original_cin = std::cin.rdbuf();
        original_cout = std::cout.rdbuf();
        std::cin.rdbuf(test_input.rdbuf());
        std::cout.rdbuf(test_output.rdbuf());
    }

    void TearDown() override {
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

TEST_F(MenuTest, NextCommandReturnsInput) {
    setInput("add");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "add");
}

TEST_F(MenuTest, NextCommandReturnsGet) {
    setInput("get");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "get");
}

TEST_F(MenuTest, NextCommandReturnsSearch) {
    setInput("search");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "search");
}

TEST_F(MenuTest, NextCommandReturnsExit) {
    setInput("exit");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "exit");
}

TEST_F(MenuTest, DisplayErrorDoesntCrash) {
    EXPECT_NO_THROW(menu.displayError("Test error message"));
}

TEST_F(MenuTest, DisplayErrorEmptyMessage) {
    EXPECT_NO_THROW(menu.displayError(""));
}

TEST_F(MenuTest, DisplayErrorLongMessage) {
    std::string longMessage = "This is a very long error message that contains many words and characters to test the display error functionality";
    EXPECT_NO_THROW(menu.displayError(longMessage));
}

TEST_F(MenuTest, MultipleCommands) {
    setInput("add\nget\nsearch");
    
    EXPECT_EQ(menu.nextCommand(), "add");
    EXPECT_EQ(menu.nextCommand(), "get");
    EXPECT_EQ(menu.nextCommand(), "search");
}

TEST_F(MenuTest, CommandWithWhitespace) {
    setInput("  add  ");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "add");
}

TEST_F(MenuTest, SingleCharCommand) {
    setInput("a");
    std::string result = menu.nextCommand();
    EXPECT_EQ(result, "a");
}

TEST_F(MenuTest, DefaultConstructor) {
    IMenu testMenu;
    EXPECT_NO_THROW(testMenu.displayError("test"));
}