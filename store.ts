
import { CategoryData, Subscription, User } from './types';
import { MOCK_SUBSCRIPTIONS } from './constants';

const CATEGORIES_KEY = 'smartpay_categories';
const SUBSCRIPTIONS_KEY = 'smartpay_subscriptions';
const USER_KEY = 'smartpay_user';
const THEME_KEY = 'smartpay_theme';
const LAST_PRICE_UPDATE_KEY = 'smartpay_last_price_update';

export type ThemeMode = 'light' | 'dark' | 'system';

export const DEFAULT_CATEGORIES: CategoryData[] = [
  { id: 'entertainment', name: 'Eğlence', icon: 'movie', color: '#E50914' },
  { id: 'education', name: 'Eğitim', icon: 'school', color: '#4CAF50' },
  { id: 'software', name: 'Yazılım', icon: 'terminal', color: '#2196F3' },
  { id: 'music', name: 'Müzik', icon: 'music_note', color: '#1DB954' },
  { id: 'health', name: 'Sağlık', icon: 'fitness_center', color: '#F44336' },
  { id: 'other', name: 'Diğer', icon: 'more_horiz', color: '#9E9E9E' }
];

export const getTheme = (): ThemeMode => {
  return (localStorage.getItem(THEME_KEY) as ThemeMode) || 'dark';
};

export const setTheme = (theme: ThemeMode) => {
  localStorage.setItem(THEME_KEY, theme);
};

export const getCategories = (): CategoryData[] => {
  const saved = localStorage.getItem(CATEGORIES_KEY);
  return saved ? JSON.parse(saved) : [...DEFAULT_CATEGORIES];
};

export const saveCategory = (category: CategoryData) => {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === category.id);
  if (index > -1) {
    categories[index] = category;
  } else {
    categories.push(category);
  }
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
};

export const deleteCategory = (id: string) => {
  const categories = getCategories().filter(c => c.id !== id);
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
};

export const getSubscriptions = (): Subscription[] => {
  const saved = localStorage.getItem(SUBSCRIPTIONS_KEY);
  return saved ? JSON.parse(saved) : [...MOCK_SUBSCRIPTIONS];
};

export const getSubscriptionById = (id: string): Subscription | undefined => {
  return getSubscriptions().find(s => s.id === id);
};

export const saveSubscription = (sub: Subscription) => {
  const subs = getSubscriptions();
  subs.push(sub);
  localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subs));
};

export const updateSubscription = (updatedSub: Subscription) => {
  const subs = getSubscriptions();
  const index = subs.findIndex(s => s.id === updatedSub.id);
  if (index > -1) {
    subs[index] = updatedSub;
    localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subs));
  }
};

export const deleteSubscription = (id: string) => {
  const subs = getSubscriptions().filter(s => s.id !== id);
  localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subs));
};

export const getLastPriceUpdate = (): number => {
  const last = localStorage.getItem(LAST_PRICE_UPDATE_KEY);
  return last ? parseInt(last) : 0;
};

export const setLastPriceUpdate = (timestamp: number) => {
  localStorage.setItem(LAST_PRICE_UPDATE_KEY, timestamp.toString());
};

export const saveUser = (user: User) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const saved = localStorage.getItem(USER_KEY);
  return saved ? JSON.parse(saved) : null;
};

export const logoutUser = () => {
  localStorage.removeItem(USER_KEY);
};
