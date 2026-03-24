import { Heart, MessageCircle, Eye, Share2, Bookmark } from 'lucide-react';
import { Publication } from '@/data/mockData';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "À l'instant";
  if (hours < 24) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days}j`;
}

export default function PublicationCard({ publication, index = 0 }: { publication: Publication; index?: number }) {
  const [liked, setLiked] = useState(publication.liked ?? false);
  const [likeCount, setLikeCount] = useState(publication.likes);
  const [saved, setSaved] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const typeBadge = {
    article: { label: 'Article', className: 'bg-info/10 text-info' },
    image: { label: 'Image', className: 'bg-success/10 text-success' },
    video: { label: 'Vidéo', className: 'bg-accent/10 text-accent' },
    document: { label: 'Document', className: 'bg-warning/10 text-warning' },
    annonce: { label: 'Annonce', className: 'bg-primary/10 text-primary' },
  }[publication.type];

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="bg-card rounded-2xl border border-border shadow-card overflow-hidden hover:shadow-elevated transition-shadow duration-300"
    >
      {publication.imageUrl && (
        <div className="relative aspect-[16/9] overflow-hidden">
          <img
            src={publication.imageUrl}
            alt={publication.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
          <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${typeBadge.className}`}>
            {typeBadge.label}
          </span>
        </div>
      )}

      <div className="p-4 md:p-5">
        <div className="flex items-center gap-3 mb-3">
          <Link to="/profile">
            <img src={publication.author.avatar} alt={publication.author.name} className="w-9 h-9 rounded-full bg-muted" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground truncate">{publication.author.name}</p>
            <p className="text-xs text-muted-foreground">@{publication.author.username} · {timeAgo(publication.createdAt)}</p>
          </div>
        </div>

        <h3 className="font-bold text-foreground mb-1.5">{publication.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{publication.content}</p>

        {publication.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {publication.tags.map(tag => (
              <span key={tag} className="text-xs font-medium text-primary bg-primary/8 px-2 py-0.5 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent transition-colors">
              <Heart size={16} className={liked ? 'fill-accent text-accent' : ''} />
              {likeCount}
            </button>
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
              <MessageCircle size={16} />
              {publication.comments}
            </button>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Eye size={16} />
              {publication.views > 1000 ? `${(publication.views / 1000).toFixed(1)}k` : publication.views}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSaved(!saved)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Bookmark size={16} className={saved ? 'fill-foreground text-foreground' : ''} />
            </button>
            <button className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
