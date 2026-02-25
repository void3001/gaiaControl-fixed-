import 'dotenv/config'; // Load env vars before anything else
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import connectDB from './src/config/database.js';
import authRoutes from './src/routes/authRoutes.js';
import xpRoutes from './src/routes/xpRoutes.js';
import pollutionRoutes from './src/routes/pollutionRoutes.js';
import analysisRoutes from './src/routes/analysisRoutes.js';
import listingRoutes from './src/routes/listingRoutes.js';
import chatRoutes from './src/routes/chatRoutes.js';
import orderRoutes from './src/routes/orderRoutes.js';
import treeRoutes from './src/routes/treeRoutes.js';
import Message from './src/models/Message.js';
import { createServer } from 'http';
import { Server } from 'socket.io';


// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: 'http://localhost:5173', // Vite default port
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true only in production with HTTPS
        httpOnly: true,
        sameSite: 'lax', // Important for cross-origin requests
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/xp', xpRoutes);
app.use('/api/pollution', pollutionRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/trees', treeRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'GaiaControl API is running' });
});

// Root route
app.get('/', (req, res) => {
    res.send('GaiaControl API is running 🚀');
});

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`⚡ Client connected: ${socket.id}`);

    socket.on('join_chat', (room) => {
        socket.join(room);
        console.log(`User joined room: ${room}`);
    });

    socket.on('send_message', async (data) => {
        try {
            // Save to database
            const message = await Message.create({
                room: data.room,
                sender: data.authorId,
                senderName: data.author,
                content: data.text,
                timestamp: data.timestamp
            });

            // Broadcast message to the room (including sender if we want simple acknowledgement, 
            // but usually we emit to room minus sender if sender adds optimistically. 
            // Data received by client logic handles this.)
            // Note: 'socket.to(room)' sends to everyone EXCEPT sender.
            // 'io.in(room)' sends to everyone INCLUDING sender.
            // Let's use io.in so everyone gets the source of truth timestamp/ID confirm?
            // Or keep socket.to and let sender use local optmistic. 
            // Current frontend uses optimistic update, so socket.to is correct.
            socket.to(data.room).emit('receive_message', data);
        } catch (error) {
            console.error('Error saving message:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
});
