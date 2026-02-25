import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    price: {
        type: Number,
        required: true,
        default: 0
    },
    co2Saved: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    originalScanId: {
        type: mongoose.Schema.Types.ObjectId, // Link back to the user's scanned item
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'sold', 'archived'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;
