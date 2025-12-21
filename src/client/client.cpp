#include <iostream>
#include <string>
#include <sys/socket.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <poll.h>

// Helper to read a line from socket byte-by-byte
std::string readLine(int socket) {
    std::string result;
    char c;
    while (true) {
        ssize_t bytes = recv(socket, &c, 1, 0);
        if (bytes <= 0) break; // Error or closed
        if (c == '\n') break;
        result += c;
    }
    return result;
}

int main(int argc, char* argv[]) {
    // 1. Validate Arguments
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <server_ip> <port>" << std::endl;
        return 1;
    }

    std::string ip = argv[1];
    int port = std::stoi(argv[2]);

    // 2. Create Socket
    int sock = socket(AF_INET, SOCK_STREAM, 0);
    if (sock < 0) {
        perror("Socket creation failed");
        return 1;
    }

    // 3. Connect to Server
    sockaddr_in server_addr{};
    server_addr.sin_family = AF_INET;
    server_addr.sin_port = htons(port);
    
    // Convert IP string to binary
    if (inet_pton(AF_INET, ip.c_str(), &server_addr.sin_addr) <= 0) {
        perror("Invalid address");
        return 1;
    }

    if (connect(sock, (struct sockaddr*)&server_addr, sizeof(server_addr)) < 0) {
        perror("Connection Failed");
        return 1;
    }

    // 4. Main Loop
    while (true) {
        // Read command from user (stdin)
        std::string command;
        if (!std::getline(std::cin, command)) break; // Exit on EOF

        // Send to server (append newline as required by protocol)
        command += "\n";
        send(sock, command.c_str(), command.length(), 0);

        // Read Response
        // First line is always the status code
        std::string statusLine = readLine(sock);
        std::cout << statusLine << std::endl;

        // Handle "200 Ok" which has a multi-line format
        if (statusLine == "200 Ok") {
            // Read the required empty line separator
            std::string emptyLine = readLine(sock);
            std::cout << emptyLine << std::endl;

            // Check if there is content following using poll()
            // This prevents blocking if the response is empty
            struct pollfd fd;
            fd.fd = sock;
            fd.events = POLLIN;
            
            // Wait up to 50ms for data
            int ret = poll(&fd, 1, 50); 
            
            if (ret > 0 && (fd.revents & POLLIN)) {
                 std::string contentLine = readLine(sock);
                 std::cout << contentLine << std::endl;
            }
        }
    }

    close(sock);
    return 0;
}