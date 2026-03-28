import mongoose from 'mongoose';
import { User } from '../models/User';
import { Sale } from '../models/Sale';
import { Notification } from '../models/Notification';
import { Message } from '../models/Message';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/aibiz_dashboard";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing data
    await User.deleteMany({});
    await Sale.deleteMany({});
    await Notification.deleteMany({});
    await Message.deleteMany({});

    // Create Admin User
    const admin = new User({
      name: "Admin User",
      email: "admin@aibiz.com",
      password: "password123", // Will be hashed by pre-save hook
      role: "Admin"
    });
    await admin.save();
    console.log("✅ Admin user created: admin@aibiz.com / password123");

    // Create Sample Sales Data
    const categories = ['Electronics', 'Home & Kitchen', 'Beauty', 'Fashion', 'Sports'];
    const sampleSales = [];
    const now = new Date();

    for (let i = 0; i < 50; i++) {
        const date = new Date(now);
        date.setMonth(now.getMonth() - Math.floor(Math.random() * 6));
        sampleSales.push({
            date,
            revenue: Math.floor(Math.random() * 5000) + 500,
            orders: Math.floor(Math.random() * 50) + 5,
            category: categories[Math.floor(Math.random() * categories.length)],
            product: "Sample Product " + i,
            quantity: Math.floor(Math.random() * 10) + 1
        });
    }
    await Sale.insertMany(sampleSales);
    console.log(`✅ ${sampleSales.length} sample sales records created`);

    // Create Sample Notifications
    await Notification.create([
        { title: "System Update", message: "Kernel upgrade successful. AI models recalibrated.", type: "success", userId: admin._id },
        { title: "Anomaly Detected", message: "Spike in 'Electronics' category detected in East region.", type: "warning", userId: admin._id },
        { title: "New Report", message: "Monthly revenue report is now available for download.", type: "info", userId: admin._id }
    ]);
    console.log("✅ Sample notifications created");

    // Create Sample Messages
    await Message.create([
        { sender: "Neural Query", content: "Analysis complete for Q1 projections. Data looks promising.", userId: admin._id },
        { sender: "System Watchdog", content: "Database optimization scheduled for 02:00 UTC.", userId: admin._id }
    ]);
    console.log("✅ Sample messages created");

    console.log("🚀 Seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seed();
