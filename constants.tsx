
// Removed non-existent Category import and updated Subscription objects to use categoryId
import { Subscription } from './types';

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
  {
    id: '1',
    name: 'Netflix',
    price: 189.99,
    currency: 'TL',
    billingDate: '2023-09-27',
    categoryId: 'entertainment',
    icon: 'play_arrow',
    planName: 'Standard Plan',
    color: '#E50914'
  },
  {
    id: '2',
    name: 'Spotify',
    price: 59.99,
    currency: 'TL',
    billingDate: '2023-09-29',
    categoryId: 'music',
    icon: 'graphic_eq',
    planName: 'Premium Individual',
    color: '#1DB954'
  }
];

export const POPULAR_SERVICES = [
  { 
    name: 'Netflix', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Netflix-new-icon.png', 
    color: '#E50914',
    defaultCategory: 'entertainment',
    defaultPrice: 189.99
  },
  { 
    name: 'Spotify', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg', 
    color: '#1DB954',
    defaultCategory: 'music',
    defaultPrice: 59.99
  },
  { 
    name: 'YouTube', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg', 
    color: '#FF0000',
    defaultCategory: 'entertainment',
    defaultPrice: 79.99
  },
  { 
    name: 'Disney+', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg', 
    color: '#006E99',
    defaultCategory: 'entertainment',
    defaultPrice: 134.99
  },
  { 
    name: 'Prime Video', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Amazon_Prime_Video_logo.svg', 
    color: '#00A8E1',
    defaultCategory: 'entertainment',
    defaultPrice: 39.00
  },
  { 
    name: 'iCloud+', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/ICloud_logo.svg', 
    color: '#007AFF',
    defaultCategory: 'software',
    defaultPrice: 12.99
  },
  { 
    name: 'ChatGPT', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg', 
    color: '#74aa9c',
    defaultCategory: 'software',
    defaultPrice: 640.00
  },
  { 
    name: 'Adobe CC', 
    logo: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Adobe_Creative_Cloud_logo_2020.svg', 
    color: '#FF0000',
    defaultCategory: 'software',
    defaultPrice: 350.00
  }
];
