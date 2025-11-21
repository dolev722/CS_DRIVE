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

enable_testing()

# build Add command tests
add_executable(add_tests 
    tests/add_tests.cpp
    src/commands/add/add.cpp
)
target_include_directories(add_tests PUBLIC src)
target_link_libraries(add_tests GTest::gtest_main)

# register tests with ctest
include(GoogleTest)
gtest_discover_tests(add_tests)

