import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CategoryTabs = ({ categories, activeCategory, onSelect }) => {
  const scrollContainerRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        setShowLeftArrow(scrollLeft > 0);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
        const scrollAmount = 200;
        scrollContainerRef.current.scrollBy({ 
            left: direction === 'left' ? -scrollAmount : scrollAmount, 
            behavior: 'smooth' 
        });
        setTimeout(checkScroll, 300); // Check after scroll animation
    }
  };

  // Auto scroll to active category
  useEffect(() => {
    if (scrollContainerRef.current) {
      // Logic to scroll to active element could go here
    }
  }, [activeCategory]);

  return (
    <div className="relative w-full group">
       {showLeftArrow && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-gradient-to-r from-background to-transparent pr-8 pl-1 py-1 h-full flex items-center">
             <Button 
                variant="secondary" 
                size="icon" 
                className="h-8 w-8 rounded-full shadow-md bg-background/80 backdrop-blur-sm border border-border"
                onClick={() => scroll('left')}
             >
                 <ChevronLeft className="w-4 h-4" />
             </Button>
        </div>
       )}

      <div 
        className="w-full overflow-x-auto pb-4 pt-1 scrollbar-hide scroll-smooth" 
        ref={scrollContainerRef}
        onScroll={checkScroll}
      >
        <div className="flex space-x-2 min-w-max px-4">
          <Button
            variant={activeCategory === null ? 'default' : 'outline'}
            className={cn("rounded-full transition-all", activeCategory === null ? "shadow-md" : "hover:bg-accent")}
            onClick={() => onSelect(null)}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? 'default' : 'outline'}
              className={cn("rounded-full whitespace-nowrap transition-all", activeCategory === category.id ? "shadow-md" : "hover:bg-accent")}
              onClick={() => onSelect(category.id)}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

       {showRightArrow && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-gradient-to-l from-background to-transparent pl-8 pr-1 py-1 h-full flex items-center">
             <Button 
                variant="secondary" 
                size="icon" 
                className="h-8 w-8 rounded-full shadow-md bg-background/80 backdrop-blur-sm border border-border"
                onClick={() => scroll('right')}
             >
                 <ChevronRight className="w-4 h-4" />
             </Button>
        </div>
       )}
    </div>
  );
};

export default CategoryTabs;
