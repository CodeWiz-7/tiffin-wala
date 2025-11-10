const sequelize = require('../config/database');
const Admin = require('../models/admin');
const User = require('../models/user');
const DeliveryEntry = require('../models/deliveryEntry');

// Get today's date
const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Sample data for seeding
const adminData = {
  username: 'admin',
  password: 'admin123'
};

const userData = [
  {
    name: 'John Doe',
    phone: '9876543210',
    address: '123 Main St, City',
    tiffinNumber: 2,
    isActive: true
  },
  {
    name: 'Jane Smith',
    phone: '8765432109',
    address: '456 Oak Ave, Town',
    tiffinNumber: 1,
    isActive: true
  },
  {
    name: 'Mike Johnson',
    phone: '7654321098',
    address: '789 Pine Rd, Village',
    tiffinNumber: 3,
    isActive: true
  },
  {
    name: 'Sarah Williams',
    phone: '6543210987',
    address: '321 Elm Blvd, County',
    tiffinNumber: 2,
    isActive: false
  }
];

// Seed function
const seed = async () => {
  try {
    // Sync database with force option to drop tables
    await sequelize.sync({ force: true });
    console.log('Database synced successfully');
    
    // Create admin
    const admin = await Admin.create(adminData);
    console.log('Admin created successfully');
    
    // Create users
    const users = await User.bulkCreate(userData);
    console.log(`Created ${users.length} users`);
    
    // Create delivery entries for today for active users
    const today = getTodayDate();
    const activeUsers = users.filter(user => user.isActive);
    
    const deliveries = await Promise.all(
      activeUsers.map(user => 
        DeliveryEntry.create({
          userId: user.id,
          date: today,
          delivered: true
        })
      )
    );
    console.log(`Created ${deliveries.length} delivery entries for today`);
    
    // Create entries for yesterday (some delivered, some not)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const yesterdayDeliveries = await Promise.all(
      activeUsers.map((user, index) => 
        DeliveryEntry.create({
          userId: user.id,
          date: yesterdayStr,
          delivered: index % 2 === 0, // Alternate between true and false
          notes: index % 2 === 0 ? '' : 'Customer not available'
        })
      )
    );
    console.log(`Created ${yesterdayDeliveries.length} delivery entries for yesterday`);
    
    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seed();