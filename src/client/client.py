import socket
import sys
import select

def read_line(sock):
    """
    Helper to read a line byte-by-byte from the socket, similar to the C++ implementation.
    This avoids buffering issues that might interfere with select().
    """
    data = b""
    while True:
        try:
            char = sock.recv(1)
            if not char: # Connection closed or error
                break
            if char == b'\n':
                break
            data += char
        except OSError:
            break
    return data.decode('utf-8')

def main():
    # 1. Validate Arguments
    if len(sys.argv) != 3:
        print(f"Usage: {sys.argv[0]} <server_ip> <port>", file=sys.stderr)
        sys.exit(1)

    server_ip = sys.argv[1]
    server_port = int(sys.argv[2])

    # 2. Create Socket and Connect
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.connect((server_ip, server_port))
    except ConnectionRefusedError:
        print("Connection Failed")
        sys.exit(1)

    # 3. Main Loop
    while True:
        try:
            # Read command from user (stdin)
            try:
                command = input()
            except EOFError:
                break # Exit on Ctrl+D (EOF)

            # Send to server (append newline as required by protocol)
            # Python 3 requires encoding string to bytes
            sock.sendall((command + '\n').encode('utf-8'))

            # Read Response
            # First line is always the status code
            status_line = read_line(sock)
            print(status_line)

            # Handle "200 Ok" which has a multi-line format
            if status_line == "200 Ok":
                # Read the required empty line separator
                empty_line = read_line(sock)
                print(empty_line)

                # Check if there is content following using select() (equivalent to C++ poll)
                # This prevents blocking if the response is empty
                # Wait up to 50ms (0.05s) for data
                ready_to_read, _, _ = select.select([sock], [], [], 0.05)

                if ready_to_read:
                    content_line = read_line(sock)
                    print(content_line)

        except (BrokenPipeError, ConnectionResetError):
            break
        except KeyboardInterrupt:
            break

    sock.close()

if __name__ == "__main__":
    main()
    