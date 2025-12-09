cmake_minimum_required(VERSION 3.14)
project(CS_DRIVE)

# use C++17
set(CMAKE_CXX_STANDARD 17)

# download gtest
include(FetchContent)
FetchContent_Declare(
  googletest
  GIT_REPOSITORY https://github.com/google/googletest.git
  GIT_TAG v1.14.0
)
FetchContent_MakeAvailable(googletest)

add_executable(app_runner
    src/main.cpp
    src/app/app.cpp
    src/app_fields/IMenu.cpp
    src/commands/post/post.cpp
    src/commands/get/get.cpp
    src/commands/search/search.cpp
    src/commands/delete/delete.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
    src/utils/file_lock.cpp
)
target_include_directories(app_runner PUBLIC 
    src
    src/app
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
    src/utils
)

add_executable(server
    src/main_server.cpp
    src/server/TCPServer.cpp
    src/server/ClientHandler.cpp
    src/app_fields/SocketMenu.cpp
    src/commands/post/post.cpp
    src/commands/get/get.cpp
    src/commands/search/search.cpp
    src/commands/delete/delete.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
    src/utils/file_lock.cpp
)
target_include_directories(server PUBLIC 
    src
    src/server
    src/app
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
    src/utils
)
add_executable(search_tests 
    tests/search_tests.cpp
    src/commands/search/search.cpp
    src/commands/post/post.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(search_tests PUBLIC 
    src 
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO

)
target_link_libraries(search_tests GTest::gtest_main)

include(GoogleTest)
# register search tests with ctest
gtest_discover_tests(search_tests)
enable_testing()

# build Post command tests
add_executable(post_tests 
    tests/post_tests.cpp
    src/commands/post/post.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(post_tests PUBLIC 
    src 
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(post_tests GTest::gtest_main)

gtest_discover_tests(post_tests)

add_executable(delete_tests 
    tests/delete_tests.cpp
    src/commands/delete/delete.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(delete_tests PUBLIC 
    src 
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
)
target_link_libraries(delete_tests GTest::gtest_main)
gtest_discover_tests(delete_tests)

add_executable(get_tests 
    tests/get_tests.cpp
    src/commands/get/get.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(get_tests PUBLIC 
    src 
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(get_tests GTest::gtest_main)
gtest_discover_tests(get_tests)

add_executable(menu_tests 
    tests/menu_tests.cpp
    src/app_fields/IMenu.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(menu_tests PUBLIC 
    src 
    src/commands
    src/app_fields
    src/IO
)
target_link_libraries(menu_tests GTest::gtest_main)
gtest_discover_tests(menu_tests)

add_executable(socketwriter_tests 
    tests/socketwriter_tests.cpp
    src/IO/SocketWriter.cpp
)

target_include_directories(socketwriter_tests PUBLIC 
    src 
    src/IO
)
target_link_libraries(socketwriter_tests GTest::gtest_main)
gtest_discover_tests(socketwriter_tests)

add_executable(tcpserver_tests 
    tests/tcpserver_tests.cpp
    src/server/TCPServer.cpp
)

target_include_directories(tcpserver_tests PUBLIC 
    src 
    src/server
)
target_link_libraries(tcpserver_tests GTest::gtest_main)
gtest_discover_tests(tcpserver_tests)

add_executable(server_integration_tests 
    tests/server_integration_tests.cpp
    src/server/TCPServer.cpp
    src/server/ClientHandler.cpp
    src/app_fields/SocketMenu.cpp
    src/commands/post/post.cpp
    src/commands/get/get.cpp
    src/commands/delete/delete.cpp
    src/commands/search/search.cpp
    src/commands/utils/utils.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
    src/utils/file_lock.cpp
)

target_include_directories(server_integration_tests PUBLIC 
    src 
    src/server
    src/app
    src/app_fields
    src/commands/post
    src/commands/get
    src/commands/delete
    src/commands/search
    src/commands/utils
    src/IO
    src/utils
)
target_link_libraries(server_integration_tests GTest::gtest_main)
gtest_discover_tests(server_integration_tests)
