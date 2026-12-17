import React, { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Check, X, Bookmark, Zap } from 'lucide-react';

const FocusCard = ({ tasks, onComplete, onPostpone, currentEnergy }) => {
  const [index, setIndex] = useState(0);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  
  const currentTask = tasks[index];

  const handleDragEnd = (event, info) => {
    if (info.offset.x > 100) {
      onComplete(currentTask.id);
      nextCard();
    } else if (info.offset.x < -100) {
      onPostpone(currentTask.id);
      nextCard();
    }
  };

  const nextCard = () => {
    setIndex(prev => prev + 1);
  };

  if (!currentTask) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-full text-center p-8 bg-white/50 rounded-[40px] m-4"
      >
        <div className="w-24 h-24 bg-md-tertiary/10 rounded-full flex items-center justify-center mb-6">
          <Check className="text-md-tertiary" size={48} />
        </div>
        <h2 className="text-2xl font-black text-gray-800 mb-2">¡Increíble!</h2>
        <p className="text-gray-400">Has agotado tus tareas para este nivel de energía. ¡Es momento de celebrar!</p>
      </motion.div>
    );
  }

  const energyColor = currentEnergy === 'high' ? '#FFB300' : currentEnergy === 'medium' ? '#4285F4' : '#34A853';

  return (
    <div className="relative w-full h-[450px] flex items-center justify-center touch-none">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentTask.id}
          style={{ 
            x, rotate, opacity,
            boxShadow: `0 20px 40px -20px ${energyColor}33`,
            borderBottomColor: `${energyColor}22`
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          whileDrag={{ scale: 1.05 }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ x: x.get() > 0 ? 500 : -500, opacity: 0, scale: 0.5 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="absolute inset-0 bg-white rounded-[40px] p-8 flex flex-col justify-between shadow-xl border-b-8 border-gray-50"
        >
          <div className="flex justify-between items-start">
            <div className={`p-3 rounded-2xl bg-gray-50 text-gray-400`}>
              <Zap size={24} style={{ color: energyColor }} />
            </div>
            <span className="text-xs font-bold text-gray-300 tracking-widest uppercase mt-3">Siguiente →</span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-3xl font-black text-gray-800 leading-[1.15] mb-4">
              {currentTask.text}
            </h2>
            <div className="h-1 w-12 bg-gray-100 rounded-full" />
          </div>

          <div className="flex justify-between items-center bg-gray-50 p-6 -mx-8 -mb-8 rounded-b-[40px]">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-400">Energía Necesaria</span>
              <span className="font-black text-gray-800 capitalize">{currentTask.energy}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => { x.set(-200); handleDragEnd(null, { offset: { x: -200 } }); }}
                className="w-12 h-12 rounded-full bg-white text-gray-300 shadow-sm flex items-center justify-center active:scale-90 transition-all"
              >
                <X size={24} />
              </button>
              <button 
                onClick={() => { x.set(200); handleDragEnd(null, { offset: { x: 200 } }); }}
                className="w-12 h-12 rounded-full bg-white text-md-tertiary shadow-sm flex items-center justify-center active:scale-90 transition-all"
              >
                <Check size={24} />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default FocusCard;
