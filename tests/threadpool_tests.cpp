#include <gtest/gtest.h>
#include "../src/server/ThreadPool.h"
#include <atomic>
#include <chrono>
#include <thread>
#include <vector>

// Test 1 - pool can be created with workers
TEST(ThreadPoolTest, CanBeCreatedWithWorkers) {
    ThreadPool pool(4);
    // if we get here without throwing, it worked
    EXPECT_TRUE(true);
}

// Test 2 - pool runs a single task
TEST(ThreadPoolTest, ExecutesSingleTask) {
    ThreadPool pool(2);
    std::atomic<bool> taskExecuted(false);
    
    pool.enqueue([&taskExecuted]() {
        taskExecuted = true;
    });
    
    // give the worker time to run
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    EXPECT_TRUE(taskExecuted);
}

// Test 3 - pool runs multiple tasks
TEST(ThreadPoolTest, ExecutesMultipleTasks) {
    ThreadPool pool(2);
    std::atomic<int> counter(0);
    
    for (int i = 0; i < 10; ++i) {
        pool.enqueue([&counter]() {
            counter++;
        });
    }
    
    // wait for all tasks
    std::this_thread::sleep_for(std::chrono::milliseconds(200));
    
    EXPECT_EQ(counter, 10);
}

// Test 4 - pool handles lots of concurrent tasks
TEST(ThreadPoolTest, HandlesConcurrentTasks) {
    ThreadPool pool(4);
    std::atomic<int> counter(0);
    const int numTasks = 100;
    
    for (int i = 0; i < numTasks; ++i) {
        pool.enqueue([&counter]() {
            std::this_thread::sleep_for(std::chrono::milliseconds(1));
            counter++;
        });
    }
    
    std::this_thread::sleep_for(std::chrono::milliseconds(500));
    
    EXPECT_EQ(counter, numTasks);
}

// Test 5 - pool stops gracefully
TEST(ThreadPoolTest, StopsGracefully) {
    ThreadPool pool(2);
    std::atomic<int> counter(0);
    
    pool.enqueue([&counter]() {
        counter++;
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
    
    pool.stop();
    
    EXPECT_GE(counter, 1);
}

// Test 6 - destructor waits for tasks to finish
TEST(ThreadPoolTest, CompletesTasksBeforeDestruction) {
    std::atomic<int> counter(0);
    
    {
        ThreadPool pool(2);
        
        for (int i = 0; i < 5; ++i) {
            pool.enqueue([&counter]() {
                std::this_thread::sleep_for(std::chrono::milliseconds(10));
                counter++;
            });
        }
        // destructor called here - should wait
    }
    
    EXPECT_EQ(counter, 5);
}

// Test 7 - tasks with different execution times all complete
TEST(ThreadPoolTest, HandlesVariableExecutionTimes) {
    ThreadPool pool(3);
    std::atomic<int> completed(0);
    
    // fast
    pool.enqueue([&completed]() {
        completed++;
    });
    
    // slow
    pool.enqueue([&completed]() {
        std::this_thread::sleep_for(std::chrono::milliseconds(50));
        completed++;
    });
    
    // medium
    pool.enqueue([&completed]() {
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
        completed++;
    });
    
    std::this_thread::sleep_for(std::chrono::milliseconds(150));
    
    EXPECT_EQ(completed, 3);
}

// Test 8 - single worker processes tasks in order
TEST(ThreadPoolTest, SingleWorkerProcessesSequentially) {
    ThreadPool pool(1);
    std::vector<int> order;
    std::mutex orderMutex;
    
    for (int i = 0; i < 5; ++i) {
        pool.enqueue([i, &order, &orderMutex]() {
            std::lock_guard<std::mutex> lock(orderMutex);
            order.push_back(i);
        });
    }
    
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    
    EXPECT_EQ(order.size(), 5);
    for (int i = 0; i < 5; ++i) {
        EXPECT_EQ(order[i], i);
    }
}
