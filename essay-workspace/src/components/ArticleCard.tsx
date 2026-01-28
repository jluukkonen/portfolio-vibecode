import React from 'react';
import { motion } from 'framer-motion';

interface ArticleCardProps {
  title: string;
  description: string;
  delay?: number;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ title, description, delay = 0 }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      className="bg-white/80 backdrop-blur-sm p-8 border-l-4 border-indigo-500 shadow-lg hover:shadow-xl transition-shadow duration-300"
    >
      <h4 className="font-serif text-xl font-bold text-deep-blue mb-3">{title}</h4>
      <p className="font-sans text-gray-600 leading-relaxed text-sm md:text-base">{description}</p>
    </motion.div>
  );
};

export default ArticleCard;