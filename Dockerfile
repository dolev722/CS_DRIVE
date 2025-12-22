# base image
FROM ubuntu:22.04

# no interactive prompts during install
ENV DEBIAN_FRONTEND=noninteractive

# install build tools AND python3 (for the python client)
RUN apt-get update && apt-get install -y build-essential cmake git python3

# copy project files
WORKDIR /app
COPY . .

# build project (Compiles Server, C++ Client, and App Runner)
RUN mkdir -p build && cd build && cmake .. && cmake --build .

# set compression directory environment variable
ENV COMPRESSION_DIR=/app/compressed_files

# create the directory inside the container
RUN mkdir -p /app/compressed_files

# expose port for TCP server
EXPOSE 8080

# default: run the interactive app
# --- Overrides ---
# Run Server:      docker run -p 8080:8080 <image> ./build/server 8080
# Run C++ Client:  docker run -it <image> ./build/client 127.0.0.1 8080
# Run Py Client:   docker run -it <image> python3 src/client/client.py 127.0.0.1 8080
CMD ["./build/app_runner"]
