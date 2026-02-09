import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetBlogPostByIdQuery } from '@/services/supabaseApi';
import { Skeleton } from '@/components/ui/skeleton';
import { Helmet } from 'react-helmet-async';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BlogPostPage = () => {
  const { id } = useParams();
  const { data: post, isLoading } = useGetBlogPostByIdQuery(id);

  if (isLoading) {
      return (
          <div className="container mx-auto px-4 py-8 max-w-3xl space-y-4">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-64 w-full rounded-xl" />
              <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
              </div>
          </div>
      );
  }

  if (!post) return <div className="container mx-auto p-8 text-center">Post not found</div>;

  return (
    <article className="min-h-screen py-12">
      <Helmet>
        <title>{post.title} | Aurora Bistro Blog</title>
      </Helmet>

      <div className="container mx-auto px-4 max-w-3xl">
        <Link to="/blog">
            <Button variant="ghost" className="mb-8 pl-0 hover:pl-0 hover:bg-transparent hover:text-primary">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to Blog
            </Button>
        </Link>

        <header className="mb-8 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-4">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-bold uppercase tracking-wider text-xs">{post.tags?.[0] || 'News'}</span>
                <span>•</span>
                <Calendar className="w-4 h-4" /> <span>{new Date(post.published_at || post.created_at).toLocaleDateString()}</span>
                <span>•</span>
                <User className="w-4 h-4" /> <span>{post.author || 'Chef Aurora'}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6 leading-tight">{post.title}</h1>
        </header>

        {post.image_url && (
            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-12 bg-muted shadow-lg">
                <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" crossOrigin="anonymous" />
            </div>
        )}

        <div className="prose prose-lg dark:prose-invert mx-auto max-w-none">
            {/* 
               In a real app, this content might be Markdown or HTML. 
               For now, assuming plain text or simple HTML render if sanitized.
               Using dangerouslySetInnerHTML if it's HTML content from a CMS.
            */}
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>
      </div>
    </article>
  );
};

export default BlogPostPage;
