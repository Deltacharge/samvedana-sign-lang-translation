import express from 'express';
import fileUpload from 'express-fileupload';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import predictRoutes from './routes/predict.js';
import cors from 'cors';

dotenv.config();

// Connect to MongoDB (non-fatal if unavailable)
connectDB();

const app = express();

// CORS — allow requests from the React frontend
app.use(cors({
  origin: 'http://localhost:5173',
}));

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handle multipart file uploads
app.use(fileUpload());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/predict', predictRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Node backend running on port ${PORT}`));
