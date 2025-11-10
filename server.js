const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const { port } = require('./config/config');
const { initScheduler, createDailyEntries } = require('./utils/scheduler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');

// Import models to ensure they're initialized
require('./models/admin');
require('./models/user');
require('./models/deliveryEntry');

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/deliveries', deliveryRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('Tiffin Management System API is running');
});

// Sync database and start server
const startServer = async () => {
  try {
    // Sync database (use { force: true } to drop tables in development)
    await sequelize.sync();
    console.log('Database synced successfully');
    
    // Create initial admin user if none exists
    const Admin = require('./models/admin');
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      await Admin.create({
        username: 'admin',
        password: 'admin123' // Change this in production!
      });
      console.log('Initial admin user created');
    }
    
    // Start server
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
      
      // Initialize scheduler
      initScheduler();
      
      // Create entries for today if server starts for the first time
      createDailyEntries();
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

startServer();