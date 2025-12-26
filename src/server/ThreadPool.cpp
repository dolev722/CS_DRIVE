#include "ThreadPool.h"

// constructor - spin up the worker threads
ThreadPool::ThreadPool(size_t numThreads) : stopping(false) {
    for (size_t i = 0; i < numThreads; ++i) {
        workers.emplace_back(&ThreadPool::workerFunction, this);
    }
}

// destructor - stop and wait for all workers
ThreadPool::~ThreadPool() {
    stop();
}

// stop the pool - signal workers to finish and wait for them
void ThreadPool::stop() {
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        if (stopping) {
            return; // already stopped
        }
        stopping = true;
    }
    
    // wake up all workers so they can exit
    condition.notify_all();
    
    // wait for all workers to finish
    for (std::thread& worker : workers) {
        if (worker.joinable()) {
            worker.join();
        }
    }
}

// worker thread function - keeps running until pool is stopped
void ThreadPool::workerFunction() {
    while (true) {
        std::function<void()> task;
        
        {
            std::unique_lock<std::mutex> lock(queueMutex);
            
            // wait until there's a task or we're stopping
            condition.wait(lock, [this]() {
                return stopping || !tasks.empty();
            });
            
            // if we're stopping and no tasks left, exit
            if (stopping && tasks.empty()) {
                return;
            }
            
            // grab the next task
            task = std::move(tasks.front());
            tasks.pop();
        }
        
        // execute the task outside the lock
        task();
    }
}
