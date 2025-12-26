#ifndef THREADPOOL_H
#define THREADPOOL_H

#include <vector>
#include <queue>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <functional>
#include <atomic>

// thread pool - reuses a fixed number of threads instead of creating new ones each time
// workers grab tasks from a queue and execute them
class ThreadPool {
public:
    // create pool with numThreads workers - they start waiting for tasks immediately
    explicit ThreadPool(size_t numThreads);
    
    // destructor waits for all queued tasks to finish
    ~ThreadPool();
    
    // can't copy or move thread pools
    ThreadPool(const ThreadPool&) = delete;
    ThreadPool& operator=(const ThreadPool&) = delete;
    ThreadPool(ThreadPool&&) = delete;
    ThreadPool& operator=(ThreadPool&&) = delete;
    
    // add a task to the queue - next free worker will pick it up
    template<class F>
    void enqueue(F&& task) {
        {
            std::lock_guard<std::mutex> lock(queueMutex);
            if (stopping) {
                return; // don't accept new tasks if we're shutting down
            }
            tasks.push(std::function<void()>(std::forward<F>(task)));
        }
        condition.notify_one(); // wake up a worker
    }
    
    // stop accepting new tasks and wait for current ones to finish
    void stop();

private:
    // worker function - loops forever waiting for tasks
    void workerFunction();
    
    std::vector<std::thread> workers;
    std::queue<std::function<void()>> tasks;
    std::mutex queueMutex;
    std::condition_variable condition;
    std::atomic<bool> stopping;
};

#endif // THREADPOOL_H
