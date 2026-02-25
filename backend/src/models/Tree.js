import mongoose from 'mongoose';

const treeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    type: {
        type: String,
        enum: ['Oak', 'Pine', 'Maple', 'Cedar', 'Birch'],
        default: 'Oak'
    },
    co2Offset: {
        type: Number,
        default: 25 // kg CO2 per year approx
    },
    status: {
        type: String,
        enum: ['sapling', 'growing', 'mature'],
        default: 'sapling'
    },
    location: {
        type: String, // Virtual location or coordinates if we add a map later
        default: 'Gaia Forest Zone A'
    },
    plantedAt: {
        type: Date,
        default: Date.now
    }
});

// Virtual for "Age"
treeSchema.virtual('ageDays').get(function() {
    const now = new Date();
    const planted = this.plantedAt;
    const diffTime = Math.abs(now - planted);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
});

const Tree = mongoose.model('Tree', treeSchema);

export default Tree;
