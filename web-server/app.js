const express = require('express');
const app = express();
const FileController = require('./controllers/FileController');

// parse JSON bodies
app.use(express.json());

// routes
app.use('/api/users', require('./routes/users'));
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/files', require('./routes/files'));

// search route (part of file operations, handled by FileController)
app.get('/api/search/:query', FileController.search);

// root endpoint
app.get('/', (req, res) => {
    res.json({ message: 'CS Drive Web Server' });
});

// only start listening if run directly (not when imported for tests)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
