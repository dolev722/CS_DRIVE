# Running Instructions

## Using Docker Compose

### Run the Interactive App
```bash
docker-compose up --build cs_drive_app
```

### Run the TCP Server
```bash
docker-compose up --build cs_drive_server
```
Server will be available on `localhost:8080`

### Run Both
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

## Notes
- Files are persisted to `./compressed_files` on your host machine
- Server port can be changed (e.g., `-p 9000:8080` maps host port 9000 to container port 8080)
- Use Ctrl+C to stop containers
