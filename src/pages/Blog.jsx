import React from 'react';
import { useGetBlogPostsQuery } from '@/services/supabaseApi';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Helmet } from 'react-helmet-async';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const BlogPage = () => {
  const { data: posts, isLoading } = useGetBlogPostsQuery();

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <Helmet>
        <title>Blog | Aurora Bistro</title>
      </Helmet>

      <div className="text-center mb-12">
          <h1 className="text-4xl font-heading font-bold mb-4">Culinary Chronicles</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Stories, recipes, and news from the kitchen of Aurora Bistro.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[1, 2, 3].map(i => <Skeleton key={i} className="h-96 w-full rounded-xl" />)}
        </div>
      ) : posts && posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
                <motion.div 
                    key={post.id} 
                    className="bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
                    whileHover={{ y: -5 }}
                >
                    <Link to={`/blog/${post.id}`} className="block h-48 bg-muted overflow-hidden">
                        {post.image_url ? (
                            <img src={post.image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" crossOrigin="anonymous" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                        )}
                    </Link>
                    <div className="p-6 flex flex-col flex-grow">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{post.tags?.[0] || 'News'}</span>
                            <span>•</span>
                            <Calendar className="w-3 h-3" /> <span>{new Date(post.published_at || post.created_at).toLocaleDateString()}</span>
                        </div>
                        <Link to={`/blog/${post.id}`}>
                            <h3 className="text-xl font-bold mb-2 font-heading group-hover:text-primary transition-colors">{post.title}</h3>
                        </Link>
                        <p className="text-muted-foreground mb-6 line-clamp-3 text-sm flex-grow">{post.excerpt}</p>
                        
                        <Link to={`/blog/${post.id}`} className="mt-auto">
                            <Button variant="link" className="p-0 h-auto font-bold">Read More <ArrowRight className="ml-1 w-4 h-4" /></Button>
                        </Link>
                    </div>
                </motion.div>
            ))}
        </div>
      ) : (
         <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">No posts found.</p>
        </div>
      )}
    </div>
  );
};

export default BlogPage;
