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

# --- MAIN APP ---
add_executable(app_runner
    src/main.cpp
    src/app/app.cpp
    src/app_fields/IMenu.cpp
    src/commands/add/add.cpp
    src/commands/get/get.cpp
    src/commands/search/search.cpp
    src/commands/delete/delete.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(app_runner PUBLIC 
    src
    src/app
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
)

add_executable(server
    src/main_server.cpp
    src/server/TCPServer.cpp
    src/server/ThreadPool.cpp
    src/server/ClientHandler.cpp
    src/app_fields/SocketMenu.cpp
    src/commands/add/add.cpp
    src/commands/get/get.cpp
    src/commands/search/search.cpp
    src/commands/delete/delete.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(server PUBLIC 
    src
    src/server
    src/app
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
)

# --- CLIENT ---
add_executable(client
    src/client/client.cpp
)

find_package(Threads REQUIRED)
target_link_libraries(app_runner PRIVATE Threads::Threads)

enable_testing()
include(GoogleTest)

# --- TEST EXECUTABLES ---

# 1. Search Tests
add_executable(search_tests 
    tests/search_tests.cpp
    src/commands/search/search.cpp
    src/commands/add/add.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(search_tests PUBLIC 
    src 
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(search_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(search_tests)

# 2. Add Tests
add_executable(add_tests 
    tests/add_tests.cpp
    src/commands/add/add.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(add_tests PUBLIC 
    src 
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(add_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(add_tests)

# 3. Delete Tests
add_executable(delete_tests 
    tests/delete_tests.cpp
    src/commands/delete/delete.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(delete_tests PUBLIC 
    src 
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/delete
    src/commands/utils
    src/IO
)
target_link_libraries(delete_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(delete_tests)

# 4. Get Tests
add_executable(get_tests 
    tests/get_tests.cpp
    src/commands/get/get.cpp
    src/app_fields/IMenu.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)
target_include_directories(get_tests PUBLIC 
    src 
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(get_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(get_tests)

# 5. Menu Tests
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
    src/commands/add/add.cpp
    src/commands/get/get.cpp
    src/commands/delete/delete.cpp
    src/commands/search/search.cpp
    src/commands/utils/utils.cpp
    src/commands/utils/filemanager.cpp
    src/IO/SocketWriter.cpp
    src/IO/StringWriter.cpp
)

target_include_directories(server_integration_tests PUBLIC 
    src 
    src/server
    src/app
    src/app_fields
    src/commands/add
    src/commands/get
    src/commands/delete
    src/commands/search
    src/commands/utils
    src/IO
)
target_link_libraries(server_integration_tests GTest::gtest_main)
gtest_discover_tests(server_integration_tests)

# 6. File Manager Tests
add_executable(filemanager_tests 
    tests/filemanager_tests.cpp
    src/commands/utils/filemanager.cpp
)
target_include_directories(filemanager_tests PUBLIC 
    src 
    src/commands/utils
)
target_link_libraries(filemanager_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(filemanager_tests)

# 7. ThreadPool Tests
add_executable(threadpool_tests 
    tests/threadpool_tests.cpp
    src/server/ThreadPool.cpp
)
target_include_directories(threadpool_tests PUBLIC 
    src 
    src/server
)
target_link_libraries(threadpool_tests GTest::gtest_main Threads::Threads)
gtest_discover_tests(threadpool_tests)
