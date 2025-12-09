#include <gtest/gtest.h>
#include "../src/IO/SocketWriter.h"
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <thread>
#include <cstring>

class SocketWriterTest : public ::testing::Test {
protected:
    int server_fd;
    int client_fd;
    int accepted_fd;
    int port;

    void SetUp() override {
        // create a test server socket
        server_fd = socket(AF_INET, SOCK_STREAM, 0);
        ASSERT_NE(server_fd, -1);

        // allow port reuse
        int opt = 1;
        setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

        sockaddr_in server_addr{};
        server_addr.sin_family = AF_INET;
        server_addr.sin_addr.s_addr = INADDR_ANY;
        server_addr.sin_port = 0; // Let OS choose port

        ASSERT_EQ(bind(server_fd, (struct sockaddr*)&server_addr, sizeof(server_addr)), 0);
        
        // get assigned port
        socklen_t addr_len = sizeof(server_addr);
        getsockname(server_fd, (struct sockaddr*)&server_addr, &addr_len);
        port = ntohs(server_addr.sin_port);

        ASSERT_EQ(listen(server_fd, 1), 0);

        // create client socket in a thread
        std::thread client_thread([this]() {
            client_fd = socket(AF_INET, SOCK_STREAM, 0);
            sockaddr_in client_addr{};
            client_addr.sin_family = AF_INET;
            client_addr.sin_port = htons(port);
            inet_pton(AF_INET, "127.0.0.1", &client_addr.sin_addr);
            connect(client_fd, (struct sockaddr*)&client_addr, sizeof(client_addr));
        });

        // accept connection
        accepted_fd = accept(server_fd, nullptr, nullptr);
        client_thread.join();
    }

    void TearDown() override {
        if (accepted_fd != -1) close(accepted_fd);
        if (client_fd != -1) close(client_fd);
        if (server_fd != -1) close(server_fd);
    }
};

TEST_F(SocketWriterTest, WriteLineTest) {
    SocketWriter writer(accepted_fd);
    
    // write line from server side
    writer.writeLine("Hello Client");
    
    // read on client side
    char buffer[1024] = {0};
    recv(client_fd, buffer, sizeof(buffer), 0);
    
    EXPECT_STREQ(buffer, "Hello Client\n");
}

TEST_F(SocketWriterTest, WriteTest) {
    SocketWriter writer(accepted_fd);
    
    // write without newline from server side
    writer.write("Test");
    
    // read on client side
    char buffer[1024] = {0};
    recv(client_fd, buffer, sizeof(buffer), 0);
    
    EXPECT_STREQ(buffer, "Test");
}

TEST_F(SocketWriterTest, ReadLineTest) {
    SocketWriter writer(accepted_fd);
    
    // send from client side
    const char* message = "Command from client\n";
    send(client_fd, message, strlen(message), 0);
    
    // read on server side
    std::string result = writer.readLine(false);
    
    EXPECT_EQ(result, "Command from client");
}

TEST_F(SocketWriterTest, ReadLineIgnoreFirstCharTest) {
    SocketWriter writer(accepted_fd);
    
    // send from client side
    const char* message = " CommandWithSpace\n";
    send(client_fd, message, strlen(message), 0);
    
    // read on server side with ignoreFirstChar = true
    std::string result = writer.readLine(true);
    
    EXPECT_EQ(result, "CommandWithSpace");
}

TEST_F(SocketWriterTest, ReadWordTest) {
    SocketWriter writer(accepted_fd);
    
    // send from client side
    const char* message = "WORD rest of line\n";
    send(client_fd, message, strlen(message), 0);
    
    // read on server side
    std::string result = writer.readWord();
    
    EXPECT_EQ(result, "WORD");
}

TEST_F(SocketWriterTest, MultipleReadWriteTest) {
    SocketWriter writer(accepted_fd);
    
    // write multiple lines
    writer.writeLine("Line1");
    writer.writeLine("Line2");
    
    // read on client side
    char buffer[1024] = {0};
    recv(client_fd, buffer, sizeof(buffer), 0);
    
    std::string received(buffer);
    EXPECT_TRUE(received.find("Line1\n") != std::string::npos);
    EXPECT_TRUE(received.find("Line2\n") != std::string::npos);
}
