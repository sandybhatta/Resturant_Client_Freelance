import React, { useState, useMemo } from 'react';
import { useGetMenuCategoriesQuery, useGetMenuItemsQuery } from '@/services/supabaseApi';
import MenuCard from '@/components/ui/MenuCard';
import CategoryTabs from '@/components/ui/CategoryTabs';
import SearchBar from '@/components/ui/SearchBar';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MenuPage = () => {
  const [activeCategory, setActiveCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: categories = [] } = useGetMenuCategoriesQuery();
  const { data: menuItems = [], isLoading } = useGetMenuItemsQuery();

  // Client-side filtering
  const filteredItems = useMemo(() => {
    if (!menuItems) return [];
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory ? item.category_id === activeCategory : true;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.description?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, activeCategory, searchTerm]);

  const handleCategorySelect = (id) => setActiveCategory(id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pb-20 md:pb-8 pt-8"
    >
      <Helmet>
        <title>Menu | Aurora Bistro</title>
        <meta name="description" content="Explore our delicious menu." />
      </Helmet>

      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-heading font-bold mb-4">Our Menu</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">Discover our carefully curated selection of dishes, crafted with passion and the finest ingredients.</p>
        </div>

        {/* Filters Section */}
        <div className="sticky top-16 z-30 bg-background/95 backdrop-blur py-4 -mx-4 px-4 md:static md:bg-transparent md:p-0 mb-8 border-b md:border-none shadow-sm md:shadow-none">
          <div className="container md:px-0 flex flex-col md:flex-row gap-4 justify-between items-center">
             <CategoryTabs categories={categories} activeCategory={activeCategory} onSelect={handleCategorySelect} />
             <SearchBar value={searchTerm} onChange={setSearchTerm} className="w-full md:w-64" />
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="space-y-3">
                        <Skeleton className="h-[200px] w-full rounded-xl" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                ))}
            </div>
        ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                    <MenuCard key={item.id} item={item} />
                ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
                <p className="text-xl font-medium mb-4">No dishes found matching your criteria.</p>
                <Button variant="outline" onClick={() => { setSearchTerm(''); setActiveCategory(null); }}>
                    Clear Filters
                </Button>
            </div>
        )}
      </div>
    </motion.div>
  );
};

export default MenuPage;
