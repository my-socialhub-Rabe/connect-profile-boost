export interface Publication {
  id: string;
  author: User;
  type: 'article' | 'image' | 'video' | 'document' | 'annonce';
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  likes: number;
  comments: number;
  views: number;
  tags: string[];
  createdAt: string;
  liked?: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  publications: number;
}

export const currentUser: User = {
  id: '1',
  name: 'Sophie Martin',
  username: 'sophie_martin',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sophie',
  bio: 'Créatrice de contenu passionnée 🎨 | Design & Tech | Paris 🇫🇷',
  followers: 1247,
  following: 382,
  publications: 48,
};

export const users: User[] = [
  currentUser,
  { id: '2', name: 'Thomas Dubois', username: 'thomas_d', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=thomas', bio: 'Photographe & Voyageur', followers: 3200, following: 540, publications: 127 },
  { id: '3', name: 'Léa Bernard', username: 'lea_b', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lea', bio: 'Dev Front-End | UI Designer', followers: 890, following: 210, publications: 34 },
  { id: '4', name: 'Marc Petit', username: 'marc_petit', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marc', bio: 'Data Scientist | Blogger Tech', followers: 5600, following: 300, publications: 256 },
  { id: '5', name: 'Camille Roy', username: 'camille_r', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=camille', bio: 'Marketing Digital | Freelance', followers: 2100, following: 430, publications: 89 },
];

export const publications: Publication[] = [
  {
    id: '1', author: users[1], type: 'image', title: 'Coucher de soleil à Santorin',
    content: 'Un moment magique capturé lors de mon dernier voyage en Grèce. Les couleurs étaient incroyables ce soir-là. 🌅',
    imageUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&h=400&fit=crop',
    likes: 342, comments: 28, views: 1890, tags: ['voyage', 'photographie', 'grèce'], createdAt: '2026-03-23T18:30:00',
  },
  {
    id: '2', author: users[2], type: 'article', title: 'Les tendances UI/UX de 2026',
    content: 'Cette année, le design minimaliste prend une nouvelle dimension avec l\'émergence du "neo-brutalism" et des interfaces immersives. Voici mon analyse complète des tendances à suivre...',
    imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&h=400&fit=crop',
    likes: 189, comments: 45, views: 3420, tags: ['design', 'uiux', 'tendances'], createdAt: '2026-03-22T10:00:00',
  },
  {
    id: '3', author: users[3], type: 'article', title: 'Introduction au Machine Learning avec Python',
    content: 'Un guide complet pour débuter dans le ML. Des concepts de base aux premiers modèles, découvrez comment l\'IA peut transformer vos projets.',
    imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=400&fit=crop',
    likes: 567, comments: 72, views: 8900, tags: ['tech', 'python', 'ia'], createdAt: '2026-03-21T14:00:00',
  },
  {
    id: '4', author: users[4], type: 'image', title: 'Mon setup home office 2026',
    content: 'Après des mois de recherche, voici mon espace de travail idéal. Productivité et esthétique en parfaite harmonie. ✨',
    imageUrl: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=600&h=400&fit=crop',
    likes: 234, comments: 56, views: 4560, tags: ['setup', 'productivité', 'remote'], createdAt: '2026-03-20T09:00:00',
  },
  {
    id: '5', author: users[1], type: 'video', title: 'Timelapse : Paris de nuit',
    content: 'Deux heures de tournage condensées en 60 secondes. La ville lumière n\'a jamais aussi bien porté son nom.',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&h=400&fit=crop',
    likes: 891, comments: 134, views: 15600, tags: ['vidéo', 'paris', 'timelapse'], createdAt: '2026-03-19T20:00:00',
  },
  {
    id: '6', author: users[2], type: 'article', title: 'Créer un design system en 2026',
    content: 'Comment structurer et maintenir un design system efficace pour votre équipe. Bonnes pratiques et outils recommandés.',
    imageUrl: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&h=400&fit=crop',
    likes: 156, comments: 23, views: 2340, tags: ['design', 'designsystem', 'frontend'], createdAt: '2026-03-18T11:00:00',
  },
];

export const trendingTags = ['#design', '#tech', '#photographie', '#ia', '#voyage', '#productivité', '#frontend', '#startup'];
