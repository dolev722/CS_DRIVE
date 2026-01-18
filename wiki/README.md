# CS_DRIVE

A Google Drive clone with a C++ TCP backend server, Node.js REST API web server, and React frontend. The backend stores compressed text files using run-length encoding and handles multiple concurrent clients with a thread pool.

## Assignment 4 - Quick Start

```bash
# 1. Build React frontend
cd client
npm install
npm run build

# 2. Run everything with Docker
cd ..
docker-compose up --build

# 3. Access the app
# Open browser: http://localhost:3000
```

**What's New in Assignment 4:**
- **Full-Stack React Application**
  - Complete Single Page Application with React Router
  - Google Drive-inspired responsive UI
  - Dark/Light theme toggle
  - Protected routes and authentication flow
  
- **User Management**
  - User registration with email validation
  - JWT-based authentication
  - Profile pictures with drag-and-drop upload
  - Account switching (multiple accounts in one browser)
  - Persistent sessions with token validation
  
- **File Management**
  - Upload files with drag-and-drop
  - Upload entire folders (preserves folder structure)
  - Create and navigate folder hierarchies
  - Move files/folders with Google Drive-style folder picker
  - Rename files and folders
  - Delete with trash/restore system
  - Download files
  - File viewer for text files and images
  
- **Search & Organization**
  - Search across files AND folders (both name and content)
  - Breadcrumb navigation
  - Grid view with file icons
  - Context menus for all actions
  
- **Sharing & Permissions**
  - Share files with other users
  - Read/Write permission levels
  - View shared files page
  - Manage permissions per file
  
- **Data Persistence**
  - All data survives container restarts
  - User accounts stored in JSON
  - File metadata persisted
  - Permissions preserved
  - JWT secret rotation forces re-login on restart

## Assignment 3 - Quick Start

```bash
# Run everything with Docker
docker-compose up --build

# Run tests (in another terminal)
cd web-server && npm test
```

**Implemented API endpoints:**
- `POST /api/users` - Register user
- `GET /api/users/:id` - Get user profile
- `POST /api/tokens` - Login (returns JWT token)
- `GET/POST/GET/:id/PATCH/:id/DELETE/:id /api/files` - File CRUD
- `GET /api/search/:query` - Search files by name/content
- `GET/POST /api/files/:id/permissions` - View/share permissions
- `PATCH/DELETE /api/files/:id/permissions/:pId` - Update/revoke permission

**Frontend:**
- Login and registration screens
- File browser with folder navigation
- File upload and management
- Search functionality
- Permission sharing

See [running-instructions.md](running-instructions.md) for verification steps.

## Branches

- **main** - current development
- **SCRUM-85-Save-assignment-2** - locked snapshot of assignment 2 code for grading

## Architecture

- **React Frontend** - Single-page application with React Router
- **Node.js Web Server** (port 3000) - Serves React app + REST API for user management, file metadata, and permissions
- **C++ TCP Server** (port 8080) - Handles file storage, compression, and search
- **Communication** - Node.js server communicates with C++ server via TCP

## What it does

### C++ Backend Server
The TCP server listens on port 8080 and provides:
- File storage with run-length encoding compression
- File retrieval (decompressed)
- File deletion
- Content and filename search
- Thread pool for handling concurrent client connections

Files are stored in `compressed_files/` and persist between runs.

### Node.js Web Server
The REST API provides:
- User registration and JWT authentication
- File and folder management with metadata
- Permission-based file sharing
- Search across file names and content (via C++ server)
- **Persistent storage** - User accounts, files, and permissions stored in JSON files
- Serves the React frontend from `/client/build`
- CORS support for development

### React Frontend
The React app provides:
- User login and registration UI
- File browser with folder navigation
- File upload and management interface
- Search functionality
- Permission sharing UI
- Responsive, Google Drive-inspired design

## Data Persistence

All application data persists across container restarts using Docker volumes:

- **User accounts** - Stored in `data/users.json` (credentials, profile pictures)
- **Files & folders** - Metadata stored in `data/files.json`, content in `compressed_files/`
- **Permissions** - Sharing data stored in `data/permissions.json`

**Session Management:**
- JWT tokens are invalidated on server restart (new secret generated)
- Users must log in again after restart, but all their data is preserved
- This ensures security while maintaining data persistence

## Running it

See [running-instructions.md](running-instructions.md) for detailed instructions.

**Quick start:**

1. Start C++ TCP server:
```bash
cd build
./server 8080
```

2. Start Node.js web server:
```bash
cd web-server
npm install
npm start
```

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

- `src/server/` - TCP server code with thread pool implementation
- `src/commands/` - Command implementations (POST, GET, DELETE, SEARCH)
- `src/IO/` - File manager with thread safety
- `client/` - React frontend application
  - `src/pages/` - Page components (Login, Register, FileBrowser, etc.)
  - `src/components/` - Reusable UI components
  - `src/services/` - API service functions
  - `src/context/` - React context (auth state management)
  - `build/` - Production build (served by Express)
- `web-server/` - Node.js REST API server
  - `routes/` - API endpoints
  - `controllers/` - Request handlers
  - `services/` - Business logic (UserService, FileService, TCPClient)
  - `middleware/` - JWT authentication
  - `tests/` - Jest test suites (87 tests, all passing)
- `tests/` - C++ test suites (89 tests, all passing)

## How it works

### C++ Backend
The server uses a **thread pool** to handle multiple clients efficiently. Instead of creating a new thread for each connection, it maintains a fixed pool of worker threads that process client requests from a task queue. File operations are protected with mutexes to ensure thread safety and prevent race conditions.

The compression uses run-length encoding: `"aaabbc"` becomes `"3a2b1c"`.

### Node.js Frontend
The web server provides a REST API following MVC architecture. It manages user authentication, file metadata, and permissions in memory, while delegating actual file storage and search operations to the C++ backend via TCP communication.

## Testing

See [test-instructions.md](test-instructions.md) for detailed instructions.

### C++ Tests
All 89 tests pass. Includes tests for:
- Each command (Add, Delete, Get, Search)
- Concurrent clients and thread pool
- Thread safety and file operations
- TCP server integration

### Node.js Tests
Run with `npm test` in the `web-server/` directory. Tests verify:
- API endpoint structure
- User registration and JWT authentication
- File CRUD operations
- Permission management
- Static file serving and CORS
- React app routing

Run specific C++ tests:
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
./threadpool_tests
```

## Thread Pool Implementation

The C++ server now uses a **thread pool** pattern instead of creating a thread per client:
- Fixed pool of worker threads (default: 8)
- Task queue with condition variables for efficient synchronization
- Graceful shutdown that completes all queued tasks
- Significantly reduces overhead for high-concurrency scenarios

This implementation follows SOLID principles - the thread pool is a new component that doesn't modify existing command or client handler code.

## Open/Closed Principle (OCP) Implementation Report
Command Name Changes: The fact that command names were changed did not require us to modify code that is meant to be "closed for changes." In our Task 1 implementation, we used a Map<String, Command> data structure within a Command Factory. Changing a command's name only requires an update at the point of registration (the key in the map), rather than modifying the server itself or the internal logic of the command. Therefore, the core code remained closed for changes.

Adding New Commands: Similarly, adding new commands did not require touching "closed" code. Thanks to the use of a shared Interface for all commands, adding a new command is achieved by creating a new class that implements the interface and adding the new command object to the Map. The server executing the commands remains unaware of which specific commands exist; it only knows how to invoke their execute() function based on the user's request through the Map.

Transition to Sockets (The Challenge): However, the fact that input/output now originates from Sockets (instead of the Console) did require us to modify "closed" code. In this exercise, we realized that our initial implementation was not sufficiently closed for changes regarding I/O. Since we were required to receive input and send output to a different destination, we had to refactor the code.

Refactoring and Future Extensibility: To resolve this, we introduced an IOutputWriter interface to decouple data transfer between different sides. The socket writer differs from the console writer, and each command now holds its own writer instance. Consequently, output operations were updated to use the write() function.

Future Outlook: Moving forward, the following will not require further changes: if we wish to redirect output or take input from a different source, we will not need to modify the "closed" code. Instead, we will simply add a new class that implements IOutputWriter. At this stage, it appears that no further changes will be required for the next part of the project.
