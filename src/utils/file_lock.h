#ifndef FILE_LOCK_H
#define FILE_LOCK_H
#include <mutex>

// TEMPORARY: Global mutex for thread-safe file operations
// TODO: Remove this when proper FileManager is implemented
// This is a temporary workaround to unblock TCP server development
extern std::mutex global_file_mutex;

#endif // FILE_LOCK_H
