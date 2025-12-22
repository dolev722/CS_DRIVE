# Test Instructions

## Running Tests Locally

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

## Expected Results
- All 81 tests should pass
- No test artifacts should remain after tests complete
- Tests include:
  - Command tests (Add, Get, Search, Delete)
  - Server integration tests
  - Concurrency tests
  - File manager tests
