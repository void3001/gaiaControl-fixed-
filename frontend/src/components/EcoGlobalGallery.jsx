import { motion } from 'framer-motion';
import { MessageCircle, DollarSign, Leaf, User, X } from 'lucide-react';

const EcoGlobalGallery = ({ listings, onChatClick, onRemoveClick, onBuyClick, currentUser }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min">
            {listings.map((listing, index) => (
                <motion.div
                    key={listing._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass rounded-2xl overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full bg-white/60 backdrop-blur-md border border-white/50"
                >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden group">
                        <img
                            src={`http://localhost:5000${listing.image}`}
                            alt={listing.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=400';
                            }}
                        />
                        <div className="absolute top-2 right-2 flex flex-col gap-2">
                            <span className="bg-emerald-500/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                                {listing.co2Saved}g CO₂ Saved
                            </span>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-gray-800 text-lg line-clamp-1" title={listing.title}>
                                {listing.title}
                            </h3>
                            <span className="text-eco-600 font-bold bg-eco-50 px-2 py-1 rounded-lg">
                                ₹{listing.price}
                            </span>
                        </div>

                        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                            {listing.description}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                    <User className="w-4 h-4 text-gray-500" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-semibold text-gray-700">
                                        {listing.seller?.username || 'Unknown'}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                        Lvl {listing.seller?.level?.split(' ')[1] || 'I'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => onBuyClick(listing)}
                                    className="px-3 py-2 bg-gradient-to-r from-emerald-600 to-green-500 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:scale-105 transition-all flex items-center gap-1"
                                >
                                    <Leaf className="w-4 h-4" />
                                    Buy
                                </button>
                                <button
                                    onClick={() => onChatClick(listing)}
                                    className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-eco-600 to-eco-500 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:scale-105 transition-all"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Chat
                                </button>
                            </div>
                        </div>
                        {/* Owner specific actions */}
                        {currentUser && listing.seller._id === currentUser._id && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent chat/card click
                                    onRemoveClick(listing);
                                }}
                                className="absolute top-2 left-2 bg-red-500/90 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition-colors z-20"
                                title="Remove Listing"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default EcoGlobalGallery;
