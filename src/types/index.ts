// 类型定义
export interface WardrobeItem {
  id: string;
  user_id: string;
  image_url: string;
  category: "上衣" | "裤子" | "裙子" | "外套" | "连衣裙" | "鞋子" | "配饰" | "其他";
  color: string;
  note?: string;
  created_at: string;
}

export interface Checkin {
  id: string;
  user_id: string;
  checkin_date: string;
  photo_url?: string;
  created_at: string;
}

export interface UserReward {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_checkin?: string;
  unlocked_badges: string[];
}
