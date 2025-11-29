# base image
FROM ubuntu:22.04

# no interactive prompts during install
ENV DEBIAN_FRONTEND=noninteractive

# install build tools
RUN apt-get update && apt-get install -y build-essential cmake git

# copy project files
WORKDIR /app
COPY . .

# build project
RUN mkdir -p build && cd build && cmake .. && cmake --build .

# set compression directory environment variable
# this points to where compressed files will be stored inside the container
ENV COMPRESSION_DIR=/app/compressed_files

# create the directory inside the container (required for volume mount)
RUN mkdir -p /app/compressed_files

# run tests
CMD ["./build/add_tests"]
