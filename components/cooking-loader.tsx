"use client";

import { motion } from "framer-motion";

export const CookingLoader = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-8">
      <div className="relative w-32 h-32">
        {/* Pan */}
        <motion.div
          className="absolute bottom-0 w-24 h-12 bg-zinc-800 rounded-b-full mx-auto left-0 right-0 z-10"
          initial={{ rotate: 0 }}
          animate={{ rotate: [-5, 5, -5] }}
          transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="absolute top-1/2 -right-12 w-16 h-4 bg-zinc-700 rounded-full origin-left -rotate-12" />
        </motion.div>

        {/* Food Items */}
        <motion.div
          className="absolute bottom-10 left-1/2 w-4 h-4 bg-orange-500 rounded-full"
          animate={{
            y: [0, -40, 0],
            x: [0, -10, 5, 0],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "circOut" }}
        />
        <motion.div
          className="absolute bottom-10 left-1/2 w-3 h-5 bg-green-500 rounded-sm"
          animate={{
            y: [0, -50, 0],
            x: [0, 15, -5, 0],
            rotate: [0, -180, -360],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "circOut", delay: 0.2 }}
        />
        <motion.div
          className="absolute bottom-10 left-1/2 w-5 h-3 bg-red-500 rounded-full"
          animate={{
            y: [0, -35, 0],
            x: [0, 5, 10, 0],
            rotate: [0, 90, 180],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "circOut", delay: 0.4 }}
        />

        {/* Steam */}
        <motion.div
          className="absolute -top-10 left-1/4 w-2 h-8 bg-white/20 rounded-full blur-sm"
          animate={{ y: [0, -20], opacity: [0, 1, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute -top-8 left-1/2 w-2 h-8 bg-white/20 rounded-full blur-sm"
          animate={{ y: [0, -20], opacity: [0, 1, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.3 }}
        />
        <motion.div
          className="absolute -top-12 left-3/4 w-2 h-8 bg-white/20 rounded-full blur-sm"
          animate={{ y: [0, -20], opacity: [0, 1, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.6 }}
        />
      </div>

      <div className="text-center space-y-2">
        <motion.h3
          className="text-xl font-bold font-heading text-primary"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          大厨正在烹饪中...
        </motion.h3>
        <p className="text-sm text-muted-foreground">正在为您挑选最佳食材，请稍候</p>
      </div>
    </div>
  );
};
