import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Crosshair } from 'lucide-react';
import { useXP } from '../contexts/XPContext';

const DailyChallenges = () => {
    const { challenges, claimChallengeReward } = useXP();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-2xl p-6 shadow-lg bg-gradient-to-br from-white to-orange-50"
        >
            <h3 className="font-bold text-lg text-eco-dark mb-4 flex items-center gap-2">
                <Crosshair className="w-5 h-5 text-orange-500" />
                Daily Assignments
            </h3>

            <div className="space-y-4">
                {challenges.map(challenge => (
                    <div
                        key={challenge.id}
                        className={`p-3 rounded-xl border transition-all ${challenge.completed
                            ? 'bg-green-50 border-green-200 opacity-60'
                            : 'bg-white border-gray-100 hover:shadow-md hover:border-orange-200'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className={`font-semibold text-sm ${challenge.completed ? 'text-gray-500 line-through' : 'text-gray-700'}`}>
                                {challenge.text}
                            </span>
                            <span className="text-xs font-bold text-orange-500 bg-orange-100 px-2 py-1 rounded-full">
                                +{challenge.xp} XP
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(challenge.current / challenge.target) * 100}%` }}
                                    className={`h-full ${challenge.completed ? 'bg-green-500' : 'bg-orange-400'}`}
                                />
                            </div>
                            <span className="text-xs text-gray-500 font-medium">
                                {challenge.current}/{challenge.target}
                            </span>

                            {challenge.completed ? (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                                <Circle className="w-5 h-5 text-gray-300" />
                            )}
                        </div>

                        {/* Auto-complete trigger for demo */}
                        {!challenge.completed && challenge.current >= challenge.target && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    claimChallengeReward(challenge.id);
                                }}
                                className="mt-2 w-full py-1 text-xs font-bold text-white bg-green-500 rounded-lg hover:bg-green-600 animate-pulse"
                            >
                                Claim Reward!
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default DailyChallenges;
