import React from 'react';
import { motion } from 'framer-motion';

const LoadingScreen = () => {
    return (
        <div className="fixed inset-0 bg-[#0B0B0B] z-[9999] flex flex-col items-center justify-center overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative flex flex-col items-center"
            >
                {/* Logo / Icon Container */}
                <div className="relative mb-8">
                    <motion.div
                        animate={{
                            boxShadow: [
                                "0 0 0px rgba(59,130,246,0)",
                                "0 0 40px rgba(59,130,246,0.2)",
                                "0 0 0px rgba(59,130,246,0)"
                            ]
                        }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="p-6 rounded-[28px] bg-white flex items-center justify-center shadow-2xl shadow-blue-500/20 border border-white/10 overflow-hidden"
                    >
                        <img 
                            src="/logo.png" 
                            alt="Thangam Agency" 
                            className="h-[140px] w-auto object-contain"
                        />
                    </motion.div>

                    {/* Ring Animation */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="absolute -inset-4 border border-[#3B82F6]/20 rounded-full border-dashed"
                    />
                </div>

                {/* Text Content */}
                <div className="text-center space-y-3 mb-12">
                    <h1 className="text-3xl font-black text-white tracking-widest uppercase">
                        Thangam <span className="text-[#3B82F6]">Agency</span>
                    </h1>
                    <div className="h-px w-12 bg-[#3B82F6]/30 mx-auto" />
                    <p className="text-[12px] text-[#A0A0A0] font-black uppercase tracking-[0.6em] opacity-90">
                        CONSTRUCTION MATERIALS
                    </p>
                </div>

                {/* Progress Bar Container */}
                <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden relative">
                    <motion.div
                        initial={{ left: "-100%" }}
                        animate={{ left: "100%" }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent"
                    />
                </div>

                <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mt-4 text-[10px] text-[#3B82F6] font-black uppercase tracking-[0.2em]"
                >
                    LOADING RESOURCES...
                </motion.p>
            </motion.div>

            {/* Version / Copyright */}
            <div className="absolute bottom-10 text-[9px] text-[#444] font-bold uppercase tracking-[0.2em]">
                System V.2.0.26 | Thangam Autonomous Command
            </div>
        </div>
    );
};

export default LoadingScreen;
