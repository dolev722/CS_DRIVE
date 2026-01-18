const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const FileController = require('./controllers/FileController');

// Load JWT auth module at startup to generate new secret
require('./middleware/jwtAuth');

// enable CORS for React development server
app.use(cors());

// parse JSON bodies with increased size limit for file uploads
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// routes
app.use('/api/users', require('./routes/users'));
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/files', require('./routes/files'));

// search route (part of file operations, handled by FileController)
app.get('/api/search/:query', FileController.search);

// serve React build files
app.use(express.static(path.join(__dirname, 'client/build')));

// catch-all route for React Router (only for non-API routes)
app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// only start listening if run directly (not when imported for tests)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
