#include <gtest/gtest.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <thread>
#include <chrono>

class TCPServer {
private:
    int port;
    int server_socket;
    bool running;

public:
    TCPServer(int port);
    ~TCPServer();
    
    bool start();
    void stop();
    int acceptClient();
    bool isRunning() const;
    int getPort() const;
};

class TCPServerTest : public ::testing::Test {
protected:
    void SetUp() override {
        // use ports in the 50000+ range to avoid conflicts
    }

    void TearDown() override {
    }
};

// test server creation with valid port
TEST_F(TCPServerTest, ServerCreationTest) {
    TCPServer server(50001);
    EXPECT_EQ(server.getPort(), 50001);
}

// test server start and stop
TEST_F(TCPServerTest, StartStopTest) {
    TCPServer server(50002);
    
    EXPECT_TRUE(server.start());
    EXPECT_TRUE(server.isRunning());
    
    server.stop();
    EXPECT_FALSE(server.isRunning());
}

// test server can bind to port
TEST_F(TCPServerTest, PortBindingTest) {
    TCPServer server(50003);
    
    // should successfully bind
    EXPECT_TRUE(server.start());
    
    // second server on same port should fail
    TCPServer server2(50003);
    EXPECT_FALSE(server2.start());
    
    server.stop();
}

// test client can connect to server
TEST_F(TCPServerTest, ClientConnectionTest) {
    TCPServer server(50004);
    ASSERT_TRUE(server.start());
    
    // create client in separate thread
    std::thread client_thread([]{
        int client_socket = socket(AF_INET, SOCK_STREAM, 0);
        ASSERT_NE(client_socket, -1);
        
        sockaddr_in server_addr{};
        server_addr.sin_family = AF_INET;
        server_addr.sin_port = htons(50004);
        inet_pton(AF_INET, "127.0.0.1", &server_addr.sin_addr);
        
        // try to connect
        int result = connect(client_socket, (struct sockaddr*)&server_addr, sizeof(server_addr));
        EXPECT_EQ(result, 0);
        
        close(client_socket);
    });
    
    // server accepts connection
    int client_fd = server.acceptClient();
    EXPECT_NE(client_fd, -1);
    
    client_thread.join();
    close(client_fd);
    server.stop();
}

// test multiple clients can connect
TEST_F(TCPServerTest, MultipleClientsTest) {
    TCPServer server(50005);
    ASSERT_TRUE(server.start());
    
    const int num_clients = 3;
    std::vector<std::thread> client_threads;
    
    // create multiple client connections
    for (int i = 0; i < num_clients; i++) {
        client_threads.emplace_back([]{
            int client_socket = socket(AF_INET, SOCK_STREAM, 0);
            
            sockaddr_in server_addr{};
            server_addr.sin_family = AF_INET;
            server_addr.sin_port = htons(50005);
            inet_pton(AF_INET, "127.0.0.1", &server_addr.sin_addr);
            
            connect(client_socket, (struct sockaddr*)&server_addr, sizeof(server_addr));
            
            // keep connection alive briefly
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
            
            close(client_socket);
        });
    }
    
    // accept all clients
    std::vector<int> client_fds;
    for (int i = 0; i < num_clients; i++) {
        int client_fd = server.acceptClient();
        EXPECT_NE(client_fd, -1);
        client_fds.push_back(client_fd);
    }
    
    // wait for clients and cleanup
    for (auto& thread : client_threads) {
        thread.join();
    }
    
    for (int fd : client_fds) {
        close(fd);
    }
    
    server.stop();
}

// test invalid port handling
TEST_F(TCPServerTest, InvalidPortTest) {
    // port 0 is invalid for our use case
    TCPServer server(0);
    EXPECT_FALSE(server.start());
}

// test server restart after stop
TEST_F(TCPServerTest, RestartTest) {
    TCPServer server(50006);
    
    ASSERT_TRUE(server.start());
    EXPECT_TRUE(server.isRunning());
    
    server.stop();
    EXPECT_FALSE(server.isRunning());
    
    // should be able to start again
    EXPECT_TRUE(server.start());
    EXPECT_TRUE(server.isRunning());
    
    server.stop();
}
