import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, MessageCircle, WifiOff, Wifi } from 'lucide-react';
import io from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';

const ChatDrawer = (props) => {
    const { isOpen, onClose, product, seller } = props;
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);
    const [connectionError, setConnectionError] = useState(null);
    const socketRef = useRef(null);

    const room = props.room || null;
    const [actualRoom, setActualRoom] = useState(null);

    // Calculate room based on product and user
    useEffect(() => {
        if (!room && product && user) {
            const scanId = product.originalScanId || product._id;

            // Allow chat on own listings for testing
            const generatedRoom = `chat_${scanId}_${user._id}`;
            console.log('🔧 DEBUG: Generated room ID:', generatedRoom);

            if (product.seller?._id === user._id) {
                console.log('⚠️ NOTE: Testing chat on your own listing');
            }

            setActualRoom(generatedRoom);
        } else if (room) {
            console.log('🔧 DEBUG: Using existing room:', room);
            setActualRoom(room);
        }
    }, [product, user, room]);

    // Main effect for chat functionality
    useEffect(() => {
        console.log('🔧 DEBUG: Main effect triggered', { isOpen, hasUser: !!user, actualRoom });

        if (isOpen && user && actualRoom) {
            console.log('✅ Conditions met for chat initialization');
            console.log('📍 Connecting to chat room:', actualRoom);

            // Fetch history
            const fetchHistory = async () => {
                try {
                    console.log('📥 Fetching chat history for room:', actualRoom);
                    const { data } = await api.get(`/chat/${actualRoom}`);
                    console.log('📥 Received', data.length, 'messages');
                    const formattedMessages = data.map(msg => ({
                        author: msg.senderName,
                        authorId: msg.sender,
                        text: msg.content,
                        time: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        timestamp: msg.timestamp
                    }));
                    setMessages(formattedMessages);
                } catch (error) {
                    console.error('❌ Error fetching chat history:', error);
                }
            };
            fetchHistory();

            // Initialize Socket.IO connection
            if (!socketRef.current) {
                console.log('🔌 Initializing Socket.IO connection...');
                console.log('🔌 Current origin:', window.location.origin);
                console.log('🔌 Socket.IO path: /socket.io');

                try {
                    socketRef.current = io(window.location.origin, {
                        path: '/socket.io',
                        withCredentials: true,
                        transports: ['websocket', 'polling'],
                        reconnection: true,
                        reconnectionDelay: 1000,
                        reconnectionDelayMax: 5000,
                        reconnectionAttempts: 5
                    });

                    console.log('🔌 Socket.IO instance created');

                    // Connection event handlers
                    socketRef.current.on('connect', () => {
                        console.log('✅ Socket.IO connected! Socket ID:', socketRef.current.id);
                        setIsConnected(true);
                        setConnectionError(null);
                    });

                    socketRef.current.on('connect_error', (error) => {
                        console.error('❌ Socket.IO connection error:', error);
                        console.error('❌ Error message:', error.message);
                        console.error('❌ Error type:', error.type);
                        setIsConnected(false);
                        setConnectionError('Failed to connect to chat server');
                    });

                    socketRef.current.on('disconnect', (reason) => {
                        console.log('⚠️ Socket.IO disconnected. Reason:', reason);
                        setIsConnected(false);
                        if (reason === 'io server disconnect') {
                            console.log('🔄 Server disconnected, attempting reconnect...');
                            socketRef.current.connect();
                        }
                    });

                    socketRef.current.on('reconnect', (attemptNumber) => {
                        console.log('🔄 Socket.IO reconnected after', attemptNumber, 'attempts');
                        setIsConnected(true);
                        setConnectionError(null);
                    });

                    socketRef.current.on('reconnect_attempt', (attemptNumber) => {
                        console.log('🔄 Reconnection attempt', attemptNumber);
                    });

                    socketRef.current.on('reconnect_error', (error) => {
                        console.error('❌ Socket.IO reconnection error:', error);
                    });

                    socketRef.current.on('reconnect_failed', () => {
                        console.error('❌ Socket.IO reconnection failed after all attempts');
                        setConnectionError('Could not reconnect to chat server');
                    });

                    // Message handler
                    socketRef.current.on('receive_message', (data) => {
                        console.log('📨 Received message:', data);
                        setMessages((prev) => [...prev, data]);
                    });

                    console.log('🔌 All Socket.IO event handlers registered');
                } catch (error) {
                    console.error('❌ Error creating Socket.IO instance:', error);
                }
            } else {
                console.log('🔌 Socket.IO already initialized, reusing connection');
            }

            // Join the chat room
            if (socketRef.current) {
                console.log('📤 Emitting join_chat for room:', actualRoom);
                socketRef.current.emit('join_chat', actualRoom);
            } else {
                console.error('❌ socketRef.current is null, cannot join room');
            }

            return () => {
                console.log('🧹 Cleanup: leaving room', actualRoom);
                if (socketRef.current) {
                    socketRef.current.emit('leave_room', actualRoom);
                }
            };
        } else {
            console.log('⏸️ Chat initialization skipped:', {
                isOpen,
                hasUser: !!user,
                actualRoom
            });
        }

        // Cleanup socket when drawer is closed
        return () => {
            if (!isOpen && socketRef.current) {
                console.log('🧹 Cleanup: disconnecting socket');
                socketRef.current.disconnect();
                socketRef.current = null;
                setIsConnected(false);
            }
        };
    }, [isOpen, user, actualRoom]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !actualRoom) {
            console.log('⚠️ Cannot send message - missing requirements');
            return;
        }

        if (!socketRef.current?.connected) {
            console.error('❌ Cannot send message - socket not connected');
            return;
        }

        const messageData = {
            room: actualRoom,
            author: user.username,
            authorId: user._id,
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now()
        };

        console.log('📤 Sending message:', messageData);
        socketRef.current.emit('send_message', messageData);

        // Add to local UI immediately (optimistic update)
        setMessages((prev) => [...prev, messageData]);
        setNewMessage('');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-eco-50">
                            <div className="flex-1">
                                <h3 className="font-bold text-eco-dark flex items-center gap-2">
                                    <MessageCircle className="w-5 h-5" />
                                    Chat with {seller?.username || 'Seller'}
                                </h3>
                                {product && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Re: {product.title}
                                    </p>
                                )}
                                {/* Connection Status */}
                                <div className="flex items-center gap-1 mt-1">
                                    {isConnected ? (
                                        <>
                                            <Wifi className="w-3 h-3 text-green-500" />
                                            <span className="text-[10px] text-green-600">Connected</span>
                                        </>
                                    ) : (
                                        <>
                                            <WifiOff className="w-3 h-3 text-red-500" />
                                            <span className="text-[10px] text-red-600">
                                                {connectionError || 'Connecting...'}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                            {messages.length === 0 ? (
                                <div className="text-center text-gray-400 mt-10">
                                    <p>Start the conversation about this eco-friendly item!</p>
                                </div>
                            ) : (
                                messages.map((msg, index) => {
                                    const isMe = msg.authorId === user?._id;
                                    return (
                                        <div
                                            key={index}
                                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                                        >
                                            <div
                                                className={`max-w-[80%] px-4 py-2 rounded-2xl ${isMe
                                                    ? 'bg-eco-500 text-white rounded-tr-none'
                                                    : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                                                    }`}
                                            >
                                                <p className="text-sm">{msg.text}</p>
                                            </div>
                                            <span className="text-[10px] text-gray-400 mt-1 px-1">
                                                {isMe ? 'You' : msg.author} • {msg.time}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder={isConnected ? "Type your message..." : "Connecting to chat..."}
                                    disabled={!isConnected}
                                    className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() || !isConnected}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-eco-500 text-white rounded-lg hover:bg-eco-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ChatDrawer;
