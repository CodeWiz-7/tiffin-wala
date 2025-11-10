const cron = require('node-cron');
const { Op } = require('sequelize');
const DeliveryEntry = require('../models/deliveryEntry');
const User = require('../models/user');
const sequelize = require('../config/database');

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Function to create delivery entries for all active users
const createDailyEntries = async () => {
  const t = await sequelize.transaction();
  
  try {
    const today = getTodayDate();
    
    // Check if entries already exist for today
    const existingEntries = await DeliveryEntry.findOne({
      where: { date: today },
      transaction: t
    });
    
    if (existingEntries) {
      console.log(`Entries for ${today} already exist. Skipping.`);
      await t.rollback();
      return;
    }
    
    // Get all active users
    const activeUsers = await User.findAll({
      where: { isActive: true },
      transaction: t
    });
    
    if (activeUsers.length === 0) {
      console.log('No active users found');
      await t.rollback();
      return;
    }
    
    // Create delivery entries for each user
    const entries = await Promise.all(
      activeUsers.map(user => 
        DeliveryEntry.create(
          {
            userId: user.id,
            date: today,
            delivered: true // Default to delivered
          },
          { transaction: t }
        )
      )
    );
    
    await t.commit();
    console.log(`Created ${entries.length} delivery entries for ${today}`);
  } catch (error) {
    await t.rollback();
    console.error('Error creating daily entries:', error);
  }
};

// Initialize scheduler
const initScheduler = () => {
  // Run every day at 12:01 AM
  cron.schedule('1 0 * * *', async () => {
    console.log('Running scheduled task: Creating daily delivery entries');
    await createDailyEntries();
  });
  
  console.log('Scheduler initialized');
};

module.exports = {
  initScheduler,
  createDailyEntries
};