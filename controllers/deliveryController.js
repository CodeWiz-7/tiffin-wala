const { Op } = require('sequelize');
const DeliveryEntry = require('../models/deliveryEntry');
const User = require('../models/user');
const sequelize = require('../config/database');

// Get all delivery entries for a specific date
exports.getDeliveriesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD'
      });
    }
    
    const deliveries = await DeliveryEntry.findAll({
      where: { date },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'phone', 'tiffinNumber']
        }
      ],
      order: [['createdAt', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries
    });
  } catch (error) {
    console.error('Error in getDeliveriesByDate:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get delivery entries for a specific user
exports.getUserDeliveries = async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;
    
    const where = { userId };
    
    // Add date range filter if provided
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      where.date = {
        [Op.gte]: startDate
      };
    } else if (endDate) {
      where.date = {
        [Op.lte]: endDate
      };
    }
    
    const deliveries = await DeliveryEntry.findAll({
      where,
      order: [['date', 'DESC']]
    });
    
    return res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries
    });
  } catch (error) {
    console.error('Error in getUserDeliveries:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update delivery status
exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { delivered, notes } = req.body;
    
    const entry = await DeliveryEntry.findByPk(id);
    
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Delivery entry not found'
      });
    }
    
    // Update fields
    if (delivered !== undefined) entry.delivered = delivered;
    if (notes !== undefined) entry.notes = notes;
    
    await entry.save();
    
    return res.status(200).json({
      success: true,
      message: 'Delivery status updated successfully',
      data: entry
    });
  } catch (error) {
    console.error('Error in updateDeliveryStatus:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Create delivery entries for all active users for a specific date
exports.createDailyEntries = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const { date } = req.body;
    
    // Validate date format
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD'
      });
    }
    
    // Check if entries already exist for this date
    const existingEntries = await DeliveryEntry.findOne({
      where: { date },
      transaction: t
    });
    
    if (existingEntries) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Entries for this date already exist'
      });
    }
    
    // Get all active users
    const activeUsers = await User.findAll({
      where: { isActive: true },
      transaction: t
    });
    
    if (activeUsers.length === 0) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'No active users found'
      });
    }
    
    // Create delivery entries for each user
    const entries = await Promise.all(
      activeUsers.map(user => 
        DeliveryEntry.create(
          {
            userId: user.id,
            date,
            delivered: true // Default to delivered
          },
          { transaction: t }
        )
      )
    );
    
    await t.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Daily entries created successfully',
      count: entries.length
    });
  } catch (error) {
    await t.rollback();
    console.error('Error in createDailyEntries:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Bulk update delivery status for multiple entries
exports.bulkUpdateDelivery = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const { entries } = req.body;
    
    if (!entries || !Array.isArray(entries)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Invalid entries format'
      });
    }
    
    const updates = await Promise.all(
      entries.map(async ({ id, delivered, notes }) => {
        const entry = await DeliveryEntry.findByPk(id, { transaction: t });
        
        if (!entry) return null;
        
        if (delivered !== undefined) entry.delivered = delivered;
        if (notes !== undefined) entry.notes = notes;
        
        await entry.save({ transaction: t });
        return entry;
      })
    );
    
    // Filter out nulls (entries not found)
    const validUpdates = updates.filter(update => update !== null);
    
    await t.commit();
    
    return res.status(200).json({
      success: true,
      message: 'Bulk update successful',
      count: validUpdates.length
    });
  } catch (error) {
    await t.rollback();
    console.error('Error in bulkUpdateDelivery:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};