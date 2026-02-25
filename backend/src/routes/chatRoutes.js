import express from 'express';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js'; // Import Listing to get item details
import User from '../models/User.js'; // Import User to get participant details
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all active conversations for the current user
router.get('/conversations', protect, async (req, res) => {
    try {
        const userId = req.user._id.toString();

        // 1. Find all distinct rooms where the user is a sender
        const sentRooms = await Message.distinct('room', { sender: userId });

        // 2. Find all rooms where user is the SELLER (active listener)
        // This is trickier because messages don't have 'receiver' field. 
        // We rely on the room convention: "chat_{scanId}_{buyerId}"
        // BUT, if I am the seller actions, I am not explicitly 'sender'.
        // So we need to find all messages where the room implies I am the seller?
        // OR better: Just query messages where I am involved? 
        // Simpler approach: 
        // A conversation exists if I sent a message OR if someone sent a message to a room concerning my item.

        // Let's rely on a simpler aggregation:
        // Find all messages. Group by room.
        // For each room, check if I am participant.
        // As Buyer: Room contains my ID? "chat_ITEM_MYID".
        // As Seller: I own the ITEM in "chat_ITEM_BUYER".

        // Get all my listings to identify rooms where I am seller
        const myListings = await Listing.find({ seller: userId });
        const myScanIds = myListings.map(l => l.originalScanId?.toString() || l._id.toString());

        // Find all messages that might concern me
        // 1. I am sender
        // 2. Room ID contains one of my scan IDs (implies I am seller) based on our naming convention

        // This regex approach is heavy but functional for MVP "chat_SCANID_BUYER"
        // We need to match 'chat_SCANID_' where SCANID is in myScanIds

        // Let's create a list of "My Seller Rooms" patterns
        // actually we can just fetch ALL messages sorted by date, then filter in JS for MVP
        // (Optimization: Add 'participants' array to Message model in future)

        const allMessages = await Message.find({}).sort({ timestamp: -1 });

        const conversationsMap = new Map();

        for (const msg of allMessages) {
            if (conversationsMap.has(msg.room)) continue; // Already processed latest msg for this room

            // Check if I am involved
            const parts = msg.room.split('_');
            // Expected format: chat_{scanId}_{buyerId}
            if (parts.length < 3) continue;

            const scanId = parts[1];
            const buyerId = parts[2];

            const isBuyer = buyerId === userId;
            const isSeller = myScanIds.includes(scanId);

            if (isBuyer || isSeller) {
                // I am involved. Fetch details.
                // If I am Buyer -> Talking to Seller (User of Listing)
                // If I am Seller -> Talking to Buyer (User ID in room string)

                let conversation = {
                    room: msg.room,
                    lastMessage: msg.content,
                    timestamp: msg.timestamp,
                    itemId: scanId,
                    otherUser: null, // To be filled
                    itemTitle: 'Unknown Item',
                    itemImage: ''
                };

                // Get Item Details
                // We need to find the listing corresponding to this scanId
                // (Note: Listing.originalScanId or Listing._id)
                // We optimized myListings earlier, usually we can look it up.
                const listing = await Listing.findOne({
                    $or: [{ originalScanId: scanId }, { _id: scanId }]
                }).populate('seller', 'username avatar');

                if (listing) {
                    conversation.itemTitle = listing.title;
                    conversation.itemImage = listing.image;

                    if (isBuyer) {
                        conversation.otherUser = listing.seller;
                    } else if (isSeller) {
                        // Other user is the buyer (from ID in room string)
                        conversation.otherUser = await User.findById(buyerId).select('username avatar level');
                    }
                }

                if (conversation.otherUser) { // Only add if valid interaction
                    conversationsMap.set(msg.room, conversation);
                }
            }
        }

        const conversations = Array.from(conversationsMap.values());
        res.json(conversations);

    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ message: 'Failed to fetch conversations' });
    }
});

// Get chat history for a room
router.get('/:room', protect, async (req, res) => {
    try {
        const { room } = req.params;

        // Fetch last 50 messages
        const messages = await Message.find({ room })
            .sort({ timestamp: 1 }) // Oldest to newest
            .limit(50);

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
