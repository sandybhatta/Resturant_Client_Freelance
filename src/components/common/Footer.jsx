import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-muted/30 border-t py-12 px-4">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
           <h3 className="font-heading text-xl font-bold mb-4">Aurora Bistro</h3>
           <p className="text-sm text-muted-foreground">Experience the finest dining with world-class flavors and ambiance.</p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Links</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Menu</li>
            <li>Reservations</li>
            <li>Events</li>
            <li>Blog</li>
          </ul>
        </div>
        {/* Add more sections */}
      </div>
      <div className="container mx-auto mt-8 pt-8 border-t text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Aurora Bistro. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
