import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, User, Loader, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ChatDrawer from '../components/ChatDrawer';
import { useAuth } from '../contexts/AuthContext';

const ChatInbox = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isdrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const { data } = await api.get('/chat/conversations');
            setConversations(data);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChat = (conv) => {
        setSelectedRoom(conv.room);
        // We construct a mock product object to pass to drawer for context headers
        setSelectedProduct({
            _id: conv.itemId,
            title: conv.itemTitle,
            seller: conv.otherUser // Just for display name context
        });
        setIsDrawerOpen(true);
    };

    return (
        <div className="min-h-screen bg-eco-light p-6 pb-24">
            <div className="max-w-4xl mx-auto pt-20">
                <header className="mb-8 relative">
                    <Link to="/dashboard" className="absolute left-0 top-1 p-2 hover:bg-gray-100 rounded-full transition-colors md:hidden">
                        <ArrowLeft className="w-6 h-6 text-gray-600" />
                    </Link>
                    <div className="md: pl-0 pl-10">
                        <h1 className="text-3xl font-bold text-eco-dark flex items-center gap-3">
                            <MessageCircle className="w-8 h-8 text-eco-600" />
                            Messages
                        </h1>
                        <p className="text-gray-500 mt-2">Manage your conversations with buyers and sellers.</p>
                    </div>
                </header>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader className="w-8 h-8 text-eco-500 animate-spin" />
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <MessageCircle className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-700">No messages yet</h3>
                        <p className="text-gray-500 mt-2">Start a conversation from the Global Gallery!</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {conversations.map((conv) => (
                            <motion.div
                                key={conv.room}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                onClick={() => handleOpenChat(conv)}
                                className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 group"
                            >
                                {/* Item Image */}
                                <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                                    {conv.itemImage ? (
                                        <img
                                            src={`http://localhost:5000${conv.itemImage}`}
                                            alt={conv.itemTitle}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.style.display = 'none';
                                                e.target.parentElement.classList.add('flex', 'items-center', 'justify-center');
                                                e.target.parentElement.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-gray-300"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <MessageCircle className="w-6 h-6 text-gray-300" />
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-bold text-gray-800 truncate">{conv.itemTitle}</h3>
                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {new Date(conv.timestamp).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs font-semibold bg-eco-50 text-eco-700 px-2 py-0.5 rounded-full">
                                            {conv.otherUser?.username || 'User'}
                                        </span>
                                        <span className="text-xs text-gray-400">•</span>
                                        <p className="text-sm text-gray-500 truncate flex-1">
                                            {conv.lastMessage}
                                        </p>
                                    </div>
                                </div>

                                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-eco-500 transition-colors" />
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            <ChatDrawer
                isOpen={isdrawerOpen}
                onClose={() => {
                    setIsDrawerOpen(false);
                    fetchConversations(); // Refresh on close to update last message/read status
                }}
                room={selectedRoom}
                product={selectedProduct}
                seller={selectedProduct?.seller} // This prop name is slightly misleading in drawer context, but used for header name
            />
        </div>
    );
};

export default ChatInbox;
