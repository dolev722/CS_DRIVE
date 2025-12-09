#include <gtest/gtest.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#include <thread>
#include <string>
#include <map>
#include "ClientHandler.h"
#include "command.h"
#include "add.h"
#include "get.h"
#include "delete.h"
#include "search.h"

class ClientHandlerTest : public ::testing::Test {
protected:
    std::map<std::string, ICommand*> commands;
    int server_socket;
    int client_socket;
    int port;

    void SetUp() override {
        // use unique port for each test
        static int base_port = 55000;
        port = base_port++;
        
        // create command map
        commands["post"] = new Add();
        commands["get"] = new Get();
        commands["delete"] = new Delete();
        commands["search"] = new Search();
        
        // create server socket
        server_socket = socket(AF_INET, SOCK_STREAM, 0);
        ASSERT_NE(server_socket, -1);
        
        int opt = 1;
        setsockopt(server_socket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
        
        sockaddr_in server_addr{};
        server_addr.sin_family = AF_INET;
        server_addr.sin_addr.s_addr = INADDR_ANY;
        server_addr.sin_port = htons(port);
        
        ASSERT_EQ(bind(server_socket, (struct sockaddr*)&server_addr, sizeof(server_addr)), 0);
        ASSERT_EQ(listen(server_socket, 1), 0);
    }

    void TearDown() override {
        delete commands["post"];
        delete commands["get"];
        delete commands["delete"];
        delete commands["search"];
        
        if (server_socket != -1) close(server_socket);
        if (client_socket != -1) close(client_socket);
    }
    
    // helper to create client connection
    int createClient() {
        int sock = socket(AF_INET, SOCK_STREAM, 0);
        sockaddr_in addr{};
        addr.sin_family = AF_INET;
        addr.sin_port = htons(port);
        inet_pton(AF_INET, "127.0.0.1", &addr.sin_addr);
        
        if (connect(sock, (struct sockaddr*)&addr, sizeof(addr)) < 0) {
            close(sock);
            return -1;
        }
        return sock;
    }
    
    // helper to send and receive
    std::string sendAndReceive(int sock, const std::string& msg) {
        send(sock, msg.c_str(), msg.length(), 0);
        
        char buffer[4096] = {0};
        ssize_t bytes = recv(sock, buffer, sizeof(buffer) - 1, 0);
        if (bytes > 0) {
            buffer[bytes] = '\0';
            return std::string(buffer);
        }
        return "";
    }
};

// test clienthandler handles post command
TEST_F(ClientHandlerTest, HandlesPostCommand) {
    // start client handler in thread
    std::thread handler_thread([this]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        ClientHandler handler(client, commands);
        handler.run();
    });
    
    // give server time to start accepting
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    // create client and send command
    int client = createClient();
    ASSERT_NE(client, -1);
    
    std::string response = sendAndReceive(client, "POST testfile data\n");
    EXPECT_TRUE(response.find("201 Created") != std::string::npos);
    
    close(client);
    handler_thread.join();
}

// test clienthandler handles get command
TEST_F(ClientHandlerTest, HandlesGetCommand) {
    std::thread handler_thread([this]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        ClientHandler handler(client, commands);
        handler.run();
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    int client = createClient();
    ASSERT_NE(client, -1);
    
    // create file first
    sendAndReceive(client, "POST getfile content\n");
    
    // then get it
    std::string response = sendAndReceive(client, "GET getfile\n");
    EXPECT_TRUE(response.find("200 Ok") != std::string::npos);
    
    // cleanup
    sendAndReceive(client, "DELETE getfile\n");
    
    close(client);
    handler_thread.join();
}

// test clienthandler handles invalid command
TEST_F(ClientHandlerTest, HandlesInvalidCommand) {
    std::thread handler_thread([this]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        ClientHandler handler(client, commands);
        handler.run();
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    int client = createClient();
    ASSERT_NE(client, -1);
    
    std::string response = sendAndReceive(client, "INVALID command\n");
    EXPECT_TRUE(response.find("400 Bad Request") != std::string::npos);
    
    close(client);
    handler_thread.join();
}

// test clienthandler handles multiple commands in sequence
TEST_F(ClientHandlerTest, HandlesMultipleCommands) {
    std::thread handler_thread([this]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        ClientHandler handler(client, commands);
        handler.run();
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    int client = createClient();
    ASSERT_NE(client, -1);
    
    // command 1: post
    std::string r1 = sendAndReceive(client, "POST multifile data\n");
    EXPECT_TRUE(r1.find("201 Created") != std::string::npos);
    
    // command 2: get
    std::string r2 = sendAndReceive(client, "GET multifile\n");
    EXPECT_TRUE(r2.find("200 Ok") != std::string::npos);
    
    // command 3: delete
    std::string r3 = sendAndReceive(client, "DELETE multifile\n");
    EXPECT_TRUE(r3.find("204 No Content") != std::string::npos);
    
    close(client);
    handler_thread.join();
}

// test clienthandler closes socket on client disconnect
TEST_F(ClientHandlerTest, ClosesSocketOnDisconnect) {
    std::atomic<bool> handler_finished{false};
    
    std::thread handler_thread([this, &handler_finished]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        ClientHandler handler(client, commands);
        handler.run();
        
        handler_finished = true;
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    int client = createClient();
    ASSERT_NE(client, -1);
    
    // send one command then close
    sendAndReceive(client, "POST temp data\n");
    close(client);
    
    // handler thread should finish
    handler_thread.join();
    EXPECT_TRUE(handler_finished.load());
}

// test static handleclient method
TEST_F(ClientHandlerTest, StaticHandleClientMethod) {
    std::thread handler_thread([this]() {
        sockaddr_in client_addr{};
        socklen_t len = sizeof(client_addr);
        int client = accept(server_socket, (struct sockaddr*)&client_addr, &len);
        
        // use static method
        ClientHandler::handleClient(client, commands);
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    int client = createClient();
    ASSERT_NE(client, -1);
    
    std::string response = sendAndReceive(client, "POST statictest data\n");
    EXPECT_TRUE(response.find("201 Created") != std::string::npos);
    
    // cleanup
    sendAndReceive(client, "DELETE statictest\n");
    
    close(client);
    handler_thread.join();
}
