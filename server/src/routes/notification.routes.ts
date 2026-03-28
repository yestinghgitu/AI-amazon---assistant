import express from 'express';
import { authenticate } from '../middleware/auth';
import { Notification } from '../models/Notification';

const router = express.Router();

// Get all notifications for a user (or all if admin)
router.get('/', authenticate, async (req: any, res) => {
  try {
    const query = req.user.role === 'Admin' ? {} : { userId: req.user.id };
    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create notification (Admin only)
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { title, message, type, userId } = req.body;
    const notification = new Notification({ title, message, type, userId });
    await notification.save();
    res.status(201).json(notification);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark as read
router.patch('/:id/read', authenticate, async (req: any, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
