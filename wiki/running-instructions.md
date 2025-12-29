# Running Instructions

## Node.js Web Server

### Install Dependencies
```bash
cd web-server
npm install
```

### Start the Web Server
```bash
cd web-server
npm start
```
The web server will be available at `http://localhost:3000`

**Note:** The web server communicates with the C++ TCP server, so make sure the TCP server is running first (see below).

---

## C++ TCP Server & Interactive App

### Using Docker Compose

#### Run the Interactive App
```bash
docker-compose up --build cs_drive_app
```

#### Run the TCP Server
```bash
docker-compose up --build cs_drive_server
```
Server will be available on `localhost:8080`

#### Run Both
```bash
docker-compose up --build
```

## Using Docker Directly

### Build the Image
```bash
docker build -t cs_drive .
```

### Run Interactive App
```bash
docker run -it -v $(pwd)/compressed_files:/app/compressed_files cs_drive
```

### Run TCP Server
```bash
docker run -p 8080:8080 -v $(pwd)/compressed_files:/app/compressed_files cs_drive ./build/server 8080
```

### Run Tests
```bash
docker run cs_drive /bin/bash -c "cd build && ctest --output-on-failure"
```

### Build & Run Locally (Without Docker)

First, ensure you have cmake, g++, and make installed, then:

```bash
# Build the C++ project
mkdir -p build && cd build
cmake ..
make -j4

# Run the TCP server
./server 8080

# In another terminal, run the web server
cd web-server
npm install
npm start
```

---

## Notes
- **Web Server**: Runs on port 3000 by default
- **TCP Server**: Runs on port 8080 (configurable)
- Files are persisted to `./compressed_files` on your host machine
- Server port can be changed (e.g., `-p 9000:8080` maps host port 9000 to container port 8080)
- Use Ctrl+C to stop servers
