import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const DishDetailsModal = ({ isOpen, onClose, item }) => {
  return (
    <AnimatePresence>
      {isOpen && item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
          >
            <Button variant="ghost" size="icon" className="absolute top-2 right-2 z-10" onClick={onClose}>
              <X className="w-6 h-6" />
            </Button>
            
            <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">{item.name}</h2>
                <div className="aspect-video bg-muted rounded-md mb-4 overflow-hidden">
                    {item.image_url && <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" crossOrigin="anonymous" />}
                </div>
                <p className="text-muted-foreground">{item.description}</p>
                <div className="mt-4 flex justify-between items-center">
                    <span className="text-xl font-bold">${item.price}</span>
                    <Button>Add to Cart</Button>
                </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DishDetailsModal;
