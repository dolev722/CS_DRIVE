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
./build/add_tests
./build/search_tests
./build/server_integration_tests
```