#ifndef TCPSERVER_H
#define TCPSERVER_H

#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>

class TCPServer {
private:
    int port;
    int server_socket;
    bool running;

public:
    // constructor - receives port number to listen on
    TCPServer(int port);
    
    // destructor - cleans up socket resources
    ~TCPServer();
    
    // start the server (create socket, bind, listen)
    bool start();
    
    // stop the server (close socket)
    void stop();
    
    // accept a client connection (blocking call)
    int acceptClient();
    
    // check if server is currently running
    bool isRunning() const;
    
    // get the port number server is listening on
    int getPort() const;
};

#endif // TCPSERVER_H
