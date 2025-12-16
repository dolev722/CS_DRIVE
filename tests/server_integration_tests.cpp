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
    tv.tv_sec = 10;  // increased from 5 to 10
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
        // Clean up any test files that might have been created
        // Use same directory logic as filemanager
        const char* dir = std::getenv("COMPRESSION_DIR");
        std::string compression_dir = (dir != nullptr) ? std::string(dir) : ".";
        
        // List of all possible test files from all tests
        std::vector<std::string> test_files = {
            "testfile", "gettest", "deltest", "searchtest", "multi",
            "racefile", "duplicate", "uniquename", "emptyfile", "casetest",
            "concurrent0", "concurrent1", "concurrent2", "concurrent3", "concurrent4"
        };
        
        // Try to delete each file from the compression directory
        for (const auto& filename : test_files) {
            std::string filepath = compression_dir + "/" + filename;
            std::remove(filepath.c_str());
        }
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
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE testfile\n");
    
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
    std::atomic<int> connect_failures{0};
    std::atomic<int> response_failures{0};
    
    for (int i = 0; i < num_clients; i++) {
        threads.emplace_back([i, &success_count, &connect_failures, &response_failures, this]() {
            // small stagger to avoid overwhelming the server
            std::this_thread::sleep_for(std::chrono::milliseconds(i * 10));
            
            int sock = createClientSocket(TEST_PORT);
            if (sock < 0) {
                connect_failures++;
                return;
            }
            
            std::string filename = "concurrent" + std::to_string(i);
            std::string cmd = "POST " + filename + " data\n";
            
            std::string response = sendCommandAndReceive(sock, cmd);
            if (response.find("201 Created") != std::string::npos) {
                success_count++;
            } else {
                response_failures++;
            }
            
            // cleanup
            sendCommandAndReceive(sock, "DELETE " + filename + "\n");
            close(sock);
        });
    }
    
    for (auto& t : threads) {
        t.join();
    }
    
    // print diagnostics if test fails
    if (success_count.load() != num_clients) {
        std::cerr << "Connect failures: " << connect_failures.load() << std::endl;
        std::cerr << "Response failures: " << response_failures.load() << std::endl;
        std::cerr << "Success count: " << success_count.load() << std::endl;
    }
    
    // all clients should succeed
    EXPECT_EQ(success_count.load(), num_clients);
}

// test race condition - two clients try to create same file
TEST_F(ServerIntegrationTest, FileCreationRaceConditionTest) {
    std::atomic<int> created_count{0};
    std::atomic<int> failed_count{0};
    
    std::thread t1([&]() {
        int sock = createClientSocket(TEST_PORT);
        if (sock < 0) return;
        
        std::string response = sendCommandAndReceive(sock, "POST racefile test\n");
        if (response.find("201 Created") != std::string::npos) {
            created_count++;
        } else if (response.find("404 Not Found") != std::string::npos) {
            failed_count++;
        }
        close(sock);
    });
    
    std::thread t2([&]() {
        int sock = createClientSocket(TEST_PORT);
        if (sock < 0) return;
        
        std::string response = sendCommandAndReceive(sock, "POST racefile test\n");
        if (response.find("201 Created") != std::string::npos) {
            created_count++;
        } else if (response.find("404 Not Found") != std::string::npos) {
            failed_count++;
        }
        close(sock);
    });
    
    t1.join();
    t2.join();
    
    // Exactly one should succeed, one should fail
    EXPECT_EQ(created_count.load(), 1) << "Expected exactly one successful creation";
    EXPECT_EQ(failed_count.load(), 1) << "Expected exactly one failure";
    
    // cleanup
    int sock = createClientSocket(TEST_PORT);
    sendCommandAndReceive(sock, "DELETE racefile\n");
    close(sock);
}

// test posting duplicate file fails
TEST_F(ServerIntegrationTest, PostDuplicateFileTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // First POST should succeed
    std::string r1 = sendCommandAndReceive(sock, "POST duplicate data1\n");
    EXPECT_TRUE(r1.find("201 Created") != std::string::npos);
    
    // Second POST with same filename should fail
    std::string r2 = sendCommandAndReceive(sock, "POST duplicate data2\n");
    EXPECT_TRUE(r2.find("404 Not Found") != std::string::npos);
    
    // Verify original content wasn't overwritten
    std::string r3 = sendCommandAndReceive(sock, "GET duplicate\n");
    EXPECT_TRUE(r3.find("data1") != std::string::npos);
    EXPECT_TRUE(r3.find("data2") == std::string::npos);
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE duplicate\n");
    close(sock);
}

// test search by filename
TEST_F(ServerIntegrationTest, SearchByFilenameTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // Create file with specific name
    sendCommandAndReceive(sock, "POST uniquename content\n");
    
    // Search for part of filename
    std::string response = sendCommandAndReceive(sock, "search unique\n");
    EXPECT_TRUE(response.find("200 Ok") != std::string::npos);
    EXPECT_TRUE(response.find("uniquename") != std::string::npos);
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE uniquename\n");
    close(sock);
}

// test empty content
TEST_F(ServerIntegrationTest, EmptyContentTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // POST with empty content (just filename + space)
    std::string r1 = sendCommandAndReceive(sock, "POST emptyfile \n");
    EXPECT_TRUE(r1.find("201 Created") != std::string::npos);
    
    // GET should return 200 Ok with empty body
    std::string r2 = sendCommandAndReceive(sock, "GET emptyfile\n");
    EXPECT_TRUE(r2.find("200 Ok") != std::string::npos);
    
    // cleanup
    sendCommandAndReceive(sock, "DELETE emptyfile\n");
    close(sock);
}

// test case insensitivity of commands
TEST_F(ServerIntegrationTest, CaseInsensitiveCommandsTest) {
    int sock = createClientSocket(TEST_PORT);
    ASSERT_NE(sock, -1) << "Failed to connect to server";
    
    // Test various case combinations
    std::string r1 = sendCommandAndReceive(sock, "post casetest data\n");
    EXPECT_TRUE(r1.find("201 Created") != std::string::npos);
    
    std::string r2 = sendCommandAndReceive(sock, "GET casetest\n");
    EXPECT_TRUE(r2.find("200 Ok") != std::string::npos);
    
    std::string r3 = sendCommandAndReceive(sock, "SEARCH data\n");
    EXPECT_TRUE(r3.find("200 Ok") != std::string::npos);
    
    std::string r4 = sendCommandAndReceive(sock, "DeLeTe casetest\n");
    EXPECT_TRUE(r4.find("204 No Content") != std::string::npos);
    
    close(sock);
}
