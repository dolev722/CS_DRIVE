# CS_DRIVE

A TCP server that stores compressed text files. Handles multiple clients at once and uses run-length encoding for compression.

## What it does

The server listens on port 8080 and lets you:
- Create files with compressed content
- Get files back (decompressed)
- Delete files
- Search for files by content or name

Files are stored in `compressed_files/` and persist between runs.

## Running it

### With Docker

Start the server:
```bash
docker-compose up --build cs_drive_server
```

Run the interactive app:
```bash
docker-compose up --build cs_drive_app
```

Run tests:
```bash
docker run --rm cs_drive /bin/bash -c "cd build && ctest --output-on-failure"
```

### Without Docker

Build:
```bash
mkdir build && cd build
cmake ..
cmake --build .
```

Run server:
```bash
./build/server 8080
```

Run tests:
```bash
cd build && ctest
```

## Project structure

- `src/server/` - TCP server code
- `src/commands/` - Command implementations (POST, GET, DELETE, SEARCH)
- `src/IO/` - File manager with thread safety
- `tests/` - 81 tests (all passing)

## How it works

The server uses threads to handle multiple clients. Each client connection gets its own thread. File operations are protected with mutexes so multiple threads don't corrupt data.

The compression is basic run-length encoding: `"aaabbc"` becomes `"3a2b1c"`.

## Testing

All tests pass (81 total). Includes tests for:
- Each command
- Concurrent clients
- Thread safety
- File operations

Run specific tests:
```bash
./add_tests
./delete_tests
./get_tests
./search_tests
./server_integration_tests
./filemanager_tests
./menu_tests
./socketwriter_tests
./tcpserver_tests
```

## Open/Closed Principle (OCP) Implementation Report
Command Name Changes: The fact that command names were changed did not require us to modify code that is meant to be "closed for changes." In our Task 1 implementation, we used a Map<String, Command> data structure within a Command Factory. Changing a command's name only requires an update at the point of registration (the key in the map), rather than modifying the server itself or the internal logic of the command. Therefore, the core code remained closed for changes.

Adding New Commands: Similarly, adding new commands did not require touching "closed" code. Thanks to the use of a shared Interface for all commands, adding a new command is achieved by creating a new class that implements the interface and adding the new command object to the Map. The server executing the commands remains unaware of which specific commands exist; it only knows how to invoke their execute() function based on the user's request through the Map.

Transition to Sockets (The Challenge): However, the fact that input/output now originates from Sockets (instead of the Console) did require us to modify "closed" code. In this exercise, we realized that our initial implementation was not sufficiently closed for changes regarding I/O. Since we were required to receive input and send output to a different destination, we had to refactor the code.

Refactoring and Future Extensibility: To resolve this, we introduced an IOutputWriter interface to decouple data transfer between different sides. The socket writer differs from the console writer, and each command now holds its own writer instance. Consequently, output operations were updated to use the write() function.

Future Outlook: Moving forward, the following will not require further changes: if we wish to redirect output or take input from a different source, we will not need to modify the "closed" code. Instead, we will simply add a new class that implements IOutputWriter. At this stage, it appears that no further changes will be required for the next part of the project.

