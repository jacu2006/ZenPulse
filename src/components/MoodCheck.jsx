import React from 'react';
import { motion } from 'framer-motion';
import { Battery, Zap, Droplets, Leaf, AlertCircle, Bolt } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MoodCheck = ({ onSelect }) => {
  const { t } = useLanguage();

  const energies = [
    { id: 'high', label: t('mood.high'), icon: Bolt, color: 'text-high-voltage', bg: 'grad-high', desc: t('mood.highDesc') },
    { id: 'medium', label: t('mood.medium'), icon: Droplets, color: 'text-flow-normal', bg: 'grad-medium', desc: t('mood.mediumDesc') },
    { id: 'low', label: t('mood.low'), icon: Leaf, color: 'text-chill-low', bg: 'grad-low', desc: t('mood.lowDesc') },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-md w-full text-center"
    >
      <motion.h1 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-4xl font-bold mb-2 tracking-tight"
      >
        {t('mood.hola')} <span className="text-white/60">{t('mood.comoEstaTu')}</span>
      </motion.h1>
      <h1 className="text-5xl font-black mb-12">{t('mood.bateriaHoy')}</h1>

      <div className="grid gap-4 mb-8">
        {energies.map((e, i) => (
          <motion.button
            key={e.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 + 0.3 }}
            onClick={() => onSelect(e.id)}
            className="flex items-center p-6 glass-card group text-left relative overflow-hidden"
          >
            <div className={`mr-6 p-4 rounded-2xl bg-white/5 group-hover:bg-white/10 transition-colors ${e.color}`}>
              <e.icon size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold">{e.label}</h3>
              <p className="text-white/50 text-sm">{e.desc}</p>
            </div>
            <div className={`absolute right-0 top-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity ${e.bg}`} />
          </motion.button>
        ))}
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        onClick={() => onSelect('critical')}
        className="flex items-center gap-2 mx-auto text-red-400 hover:text-red-300 transition-colors py-4"
      >
        <AlertCircle size={18} />
        <span>{t('mood.critical')}</span>
      </motion.button>
    </motion.div>
  );
};

export default MoodCheck;
