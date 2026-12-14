const app = require('./app');
const { connectDB } = require('./config/sequelize');
const dotenv = require('dotenv');
dotenv.config();

const port = process.env.PORT || 5000;

connectDB().then(() => {
    const server = app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });

    process.on('unhandledRejection', (err) => {
        console.log('UNHANDLED REJECTION! Shutting down...');
        console.log(err.name, err.message);
        server.close(() => process.exit(1));
    });
});