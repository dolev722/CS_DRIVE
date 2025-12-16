#include <gtest/gtest.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <thread>
#include <chrono>
#include <string>
#include <cstring>
#include <map>
#include "TCPServer.h"
#include "ClientHandler.h"
#include "command.h"
#include "add.h"
#include "get.h"
#include "delete.h"
#include "search.h"

// helper function to create client socket and connect
int createClientSocket(int port) {
    int sock = socket(AF_INET, SOCK_STREAM, 0);
    if (sock < 0) return -1;
    
    sockaddr_in server_addr{};
    server_addr.sin_family = AF_INET;
    server_addr.sin_port = htons(port);
    inet_pton(AF_INET, "127.0.0.1", &server_addr.sin_addr);
    
    if (connect(sock, (struct sockaddr*)&server_addr, sizeof(server_addr)) < 0) {
        close(sock);
        return -1;
    }
    
    return sock;
}

// helper function to send command and receive response
std::string sendCommandAndReceive(int sock, const std::string& command) {
    // send command
    send(sock, command.c_str(), command.length(), 0);
    
    // set timeout for receive
    struct timeval tv;
    tv.tv_sec = 5;
    tv.tv_usec = 0;
    setsockopt(sock, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
    
    // receive response
    char buffer[4096] = {0};
    ssize_t bytes = recv(sock, buffer, sizeof(buffer) - 1, 0);
    
    if (bytes > 0) {
        buffer[bytes] = '\0';
        return std::string(buffer);
    }
    
    return "";
}

class ServerIntegrationTest : public ::testing::Test {
protected:
    static std::thread* server_thread;
    static const int TEST_PORT = 60000;
    
    static void SetUpTestSuite() {
        // start server automatically in background thread
        server_thread = new std::thread([]() {
            std::cout << "[SERVER] Starting server on port " << TEST_PORT << std::endl;
            
            // Initialize shared filemanager
            std::shared_ptr<filemanager> fm = std::make_shared<filemanager>();
            
            // create command map
            std::map<std::string, ICommand*> commands;
            commands["post"] = new Add(fm);
            commands["search"] = new Search(fm);
            commands["get"] = new Get(fm);
            commands["delete"] = new Delete(fm);
            
            // create and start server
            TCPServer server(TEST_PORT);
            if (!server.start()) {
                std::cerr << "[SERVER] Failed to start!" << std::endl;
                return;
            }
            
            std::cout << "[SERVER] Server started, accepting clients..." << std::endl;
            
            // accept clients in loop
            while (true) {
                int client_socket = server.acceptClient();
                std::cout << "[SERVER] Client connected: socket=" << client_socket << std::endl;
                if (client_socket < 0) continue;
                
                // handle client in separate thread
                std::thread client_thread(ClientHandler::handleClient, client_socket, commands);
                client_thread.detach();
            }
        });
        
        // wait for server to be ready
        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }
    
    void SetUp() override {
        // wait a bit between tests to avoid issues
        std::this_thread::sleep_for(std::chrono::milliseconds(100));
    }

    void TearDown() override {
    }
};

// initialize static member
std::thread* ServerIntegrationTest::server_thread = nullptr;

// test post command creates file
TEST_F(ServerIntegrationTest, AddCommandTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    std::cout << "Connected to server, sending command..." << std::endl;
    std::string response = sendCommandAndReceive(sock, "POST testfile hello\n");
    std::cout << "Received response: '" << response << "'" << std::endl;
    EXPECT_TRUE(response.find("201 Created") != std::string::npos) << "Response: " << response;
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    shutdown(sock, SHUT_RDWR);
    close(sock);
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
}

// test get command retrieves file
TEST_F(ServerIntegrationTest, GetCommandTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // first create a file
    sendCommandAndReceive(sock, "POST gettest hello world\n");
    
    // then get it
    std::string response = sendCommandAndReceive(sock, "GET gettest\n");
    EXPECT_TRUE(response.find("200 Ok") != std::string::npos);
    EXPECT_TRUE(response.find("hello world") != std::string::npos);
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE gettest\n");
    close(sock);
}

// test delete command removes file
TEST_F(ServerIntegrationTest, DeleteCommandTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // create file
    sendCommandAndReceive(sock, "POST deltest data\n");
    
    // delete it
    std::string response = sendCommandAndReceive(sock, "DELETE deltest\n");
    EXPECT_TRUE(response.find("204 No Content") != std::string::npos);
    
    close(sock);
}

// test search command finds files
TEST_F(ServerIntegrationTest, SearchCommandTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // create test file
    sendCommandAndReceive(sock, "POST searchtest findme\n");
    
    // search for content
    std::string response = sendCommandAndReceive(sock, "search findme\n");
    std::cout << "Search response: '" << response << "'" << std::endl;
    EXPECT_TRUE(response.find("200 Ok") != std::string::npos) << "Response: " << response;
    EXPECT_TRUE(response.find("searchtest") != std::string::npos) << "Response: " << response;
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE searchtest\n");
    close(sock);
}

// test invalid command returns 400
TEST_F(ServerIntegrationTest, InvalidCommandTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    std::string response = sendCommandAndReceive(sock, "INVALID command\n");
    EXPECT_TRUE(response.find("400 Bad Request") != std::string::npos);
    
    close(sock);
}

// test multiple commands on same connection
TEST_F(ServerIntegrationTest, MultipleCommandsTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // post
    std::string r1 = sendCommandAndReceive(sock, "POST multi test\n");
    EXPECT_TRUE(r1.find("201 Created") != std::string::npos);
    
    // get
    std::string r2 = sendCommandAndReceive(sock, "GET multi\n");
    EXPECT_TRUE(r2.find("200 Ok") != std::string::npos);
    
    // delete
    std::string r3 = sendCommandAndReceive(sock, "DELETE multi\n");
    EXPECT_TRUE(r3.find("204 No Content") != std::string::npos);
    
    close(sock);
}

// test multiple concurrent clients
TEST_F(ServerIntegrationTest, MultipleConcurrentClientsTest) {
    const int num_clients = 5;
    std::vector<std::thread> threads;
    std::atomic<int> success_count{0};
    
    for (int i = 0; i < num_clients; i++) {
        threads.emplace_back([i, &success_count, this]() {
            int sock = createClientSocket(TEST_PORT);
            if (sock < 0) return;
            
            std::string filename = "concurrent" + std::to_string(i);
            std::string cmd = "POST " + filename + " data\n";
            
            std::string response = sendCommandAndReceive(sock, cmd);
            if (response.find("201 Created") != std::string::npos) {
                success_count++;
            }
            
            // cleanup
            sendCommandAndReceive(sock, "DELETE " + filename + "\n");
            close(sock);
        });
    }
    
    for (auto& t : threads) {
        t.join();
    }
    
    // all clients should succeed
    EXPECT_EQ(success_count.load(), num_clients);
}
