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
RUN mkdir build && cd build && cmake .. && cmake --build .

# run tests
CMD ["./build/app_runner"]
