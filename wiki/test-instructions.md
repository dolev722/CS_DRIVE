# Test Instructions

## Assignment 4 - Testing with Data Persistence

**Note:** Assignment 4 includes data persistence. There's no testing for the UI/UX components, all tests done were manual.

To start fresh for testing:
```bash
# Stop containers and remove volumes
docker-compose down -v

# Remove local data
rm -rf data/ compressed_files/

# Start fresh
docker-compose up --build
```

---

## Assignment 3 - Quick Test

```bash
cd web-server
npm test
```

### Expected Results
- `users.test.js` - PASS (user registration)
- `tokens.test.js` - PASS (user login)
- `files.test.js` - PASS (file CRUD)
- `permissions.test.js` - PASS (file sharing)
- `integration.test.js` - PASS (full user flows)
- `app.test.js` - PASS (endpoint structure)

---

## Node.js Web Server Tests

### Run All Web Server Tests
```bash
cd web-server
npm test
```

### Run Specific Test File
```bash
cd web-server
npm test -- integration.test.js
```

### Integration Tests
The `integration.test.js` file tests full user flows:
- Register → Login → List files
- Register → Login → Create file → Get file
- Register → Login → Create folder → Create file in folder
- Register → Create file → Search finds file
- Search only returns files user has access to
- Login with wrong password fails
- File operations without X-User-Id fail
- Cannot access other user's files

---

## C++ Server Tests

### Running Tests Locally

### Run All Tests
From build directory:
```bash
ctest
```

### Run Specific Test Suite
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

### Verbose Output
```bash
ctest --verbose
```

### Show Only Failures
```bash
ctest --output-on-failure
```

## Running Tests in Docker

### Run All Tests
```bash
docker run --rm cs_drive /bin/bash -c "cd build && ctest --output-on-failure"
```

### Run Specific Test Suite
```bash
docker run --rm cs_drive ./build/add_tests
```

### Expected Results
- All 89 tests should pass
- No test artifacts should remain after tests complete
- Tests include:
  - Command tests (Add, Get, Search, Delete)
  - Server integration tests (TCP server with concurrent clients)
  - Thread pool tests (8 tests verifying concurrent task execution)
  - Concurrency tests
  - File manager tests

---

## Full System Test

To test the complete system (Node.js + C++ server):

1. **Start the C++ TCP Server**
   ```bash
   cd build
   ./server 8080
   ```

2. **In another terminal, run Node.js tests**
   ```bash
   cd web-server
   npm test
   ```

3. **Test with curl**
   ```bash
   # Test web server
   curl http://localhost:3000/
   
   # Test API endpoints
   curl http://localhost:3000/api/files
   curl http://localhost:3000/api/users/some-id
   ```
