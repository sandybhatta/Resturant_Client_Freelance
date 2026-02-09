import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const SearchBar = ({ value, onChange, className }) => {
  return (
    <div className={cn("relative w-full max-w-md", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search for dishes..."
        className="w-full pl-10 pr-10 h-10 border rounded-full bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow text-sm"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
