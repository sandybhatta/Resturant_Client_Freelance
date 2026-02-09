import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/features/cart/cartSlice';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const MenuCard = ({ item }) => {
  const dispatch = useDispatch();

  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    dispatch(addToCart({ ...item, quantity }));
    toast.success(`Added ${quantity} ${item.name}${quantity > 1 ? 's' : ''} to cart`);
    setQuantity(1); // Reset after adding
  };

  return (
    <motion.div
      className="group relative bg-card border border-border rounded-xl overfloy-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full"
      whileHover={{ y: -5 }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-muted">
        {item.image_url ? (
            <img 
                src={item.image_url} 
                alt={item.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                crossOrigin="anonymous"
            />
        ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
        )}
        
        {item.is_special && (
            <Badge variant="destructive" className="absolute top-2 left-2">Special</Badge>
        )}
        {item.is_featured && !item.is_special && (
            <Badge className="absolute top-2 left-2 bg-yellow-500 text-black border-none">Featured</Badge>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
            <h3 className="font-heading font-bold text-lg leading-tight group-hover:text-primary transition-colors">{item.name}</h3>
            <span className="font-bold text-primary text-lg">${item.price}</span>
        </div>
        
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">{item.description}</p>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-dashed">
             {/* Tags could go here */}
             <div className="flex gap-3 items-center bg-muted/30 rounded-full p-1 border">
                 <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-background transition-colors"
                    disabled={quantity <= 1}
                 >
                     <Minus className="w-3 h-3" />
                 </button>
                 <span className="text-sm font-semibold w-4 text-center">{quantity}</span>
                 <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-background transition-colors"
                 >
                     <Plus className="w-3 h-3" />
                 </button>
             </div>
             
             <Button size="sm" onClick={handleAddToCart} className="rounded-full px-6">
                Add
             </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default MenuCard;
