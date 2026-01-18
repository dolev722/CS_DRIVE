# Running Instructions

## Assignment 4 - Quick Start (Docker Compose)

**Run the application:**
```bash
docker-compose up --build
```

This starts:
- C++ TCP Server on `localhost:8080`
- Node.js Web Server on `localhost:3000` (serves React app + API)
- React App accessible at `http://localhost:3000`

**Using the application:**
1. Open browser to `http://localhost:3000`
2. Register a new account
3. Login
4. Use the file browser interface

**Data persistence:**
- User accounts, files, and permissions stored in `./data/` and `./compressed_files/`
- Data survives container restarts
- Sessions expire on restart (need to login again)

**Stopping:**
```bash
# Stop containers
docker-compose down

# Stop and remove volumes (deletes all data)
docker-compose down -v
```

---

## Assignment 3 - Quick Start (Docker Compose)

The easiest way to run the complete system for Assignment 3:

```bash
# Start both C++ server and Node.js web server
docker-compose up --build
```

This starts:
- C++ TCP Server on `localhost:8080`
- Node.js Web Server on `localhost:3000`

### Verify Docker Setup Works

After running `docker-compose up --build`, verify in a new terminal:

```bash
# 1. Check web server is running
curl http://localhost:3000/

# 2. Register a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "secret123", "name": "Test"}'
# Expected: HTTP 201 with Location header

# 3. Login
curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "secret123"}'
# Expected: HTTP 200 with {"id": "user-uuid"}

# 4. List files (replace USER_ID with the id from login)
curl http://localhost:3000/api/files -H "X-User-Id: USER_ID"
# Expected: HTTP 200 with []

# 5. Create a file
curl -X POST http://localhost:3000/api/files \
  -H "Content-Type: application/json" \
  -H "X-User-Id: USER_ID" \
  -d '{"name": "report.txt", "type": "file", "content": "Hello World"}'
# Expected: HTTP 201 with Location header

# 6. Search for files
curl "http://localhost:3000/api/search/report" -H "X-User-Id: USER_ID"
# Expected: HTTP 200 with array of matching files

# 7. Get file permissions (replace FILE_ID)
curl http://localhost:3000/api/files/FILE_ID/permissions -H "X-User-Id: USER_ID"
# Expected: HTTP 200 with [] (empty until shared)
```

---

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
