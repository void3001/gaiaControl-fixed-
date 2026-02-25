import { motion } from 'framer-motion';
import { TreeDeciduous, TreePine, TreePalm } from 'lucide-react';

const TreeCard = ({ tree, index }) => {

    // Select icon based on tree type (simple mapping)
    const getTreeIcon = (type) => {
        const lowerType = type.toLowerCase();
        if (lowerType.includes('pine')) return <TreePine className="w-12 h-12 text-emerald-600" />;
        if (lowerType.includes('palm')) return <TreePalm className="w-12 h-12 text-emerald-600" />;
        return <TreeDeciduous className="w-12 h-12 text-emerald-600" />;
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-xl transition-all border border-eco-100 bg-white/60"
        >
            <div className="w-20 h-20 rounded-full bg-eco-50 flex items-center justify-center mb-4 shadow-inner">
                {getTreeIcon(tree.type)}
            </div>

            <h3 className="font-bold text-gray-800 text-lg">{tree.type} Tree</h3>
            <span className={`text-xs px-2 py-1 rounded-full font-semibold mb-3 ${tree.status === 'mature' ? 'bg-green-100 text-green-700' :
                    tree.status === 'growing' ? 'bg-lime-100 text-lime-700' :
                        'bg-yellow-100 text-yellow-700'
                }`}>
                {tree.status.charAt(0).toUpperCase() + tree.status.slice(1)}
            </span>

            <div className="w-full space-y-2 mt-2">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Age</span>
                    <span className="font-medium text-gray-700">{tree.ageDays || 0} days</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">CO₂ Offset</span>
                    <span className="font-bold text-eco-600">{tree.co2Offset} kg/yr</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Planted</span>
                    <span className="text-gray-600">{new Date(tree.plantedAt).toLocaleDateString()}</span>
                </div>
            </div>
        </motion.div>
    );
};

export default TreeCard;
