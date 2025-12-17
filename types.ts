
export interface CategoryData {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: string;
  billingDate: string;
  categoryId: string;
  icon: string;
  planName?: string;
  color?: string;
  reminderDays?: number; // Hatırlatıcı: Ödemeden kaç gün önce? (0 = aynı gün, -1 = kapalı)
  pushEnabled?: boolean; // Tarayıcı bildirimi gönderilsin mi?
}

export interface User {
  name: string;
  email: string;
  phoneNumber?: string;
  avatar?: string;
}
