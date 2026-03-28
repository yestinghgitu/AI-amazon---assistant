import express from 'express';
import { authenticate } from '../middleware/auth';
import { Message } from '../models/Message';

const router = express.Router();

// Get all messages for user
router.get('/', authenticate, async (req: any, res) => {
  try {
    const messages = await Message.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Send a message
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { content, sender, avatar } = req.body;
    const message = new Message({ 
      content, 
      sender, 
      avatar, 
      userId: req.user.id 
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
