export interface Quote {
  id: string;
  text: string;
  author: string;
  category?: string;
  isFavorite?: boolean;
  createdAt?: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
  user_id?: string;
}

export interface GroupQuote {
  id: string;
  group_id: string;
  text: string;
  author: string;
  category?: string;
  created_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  group_id: string;
  quote_id: string;
  shared_by: string;
  is_read: boolean;
  created_at: string;
  groups?: {
    name: string;
  };
  quotes?: {
    text: string;
    author: string;
  };
}

export interface Contact {
  id: string;
  user_id: string;
  contact_user_id?: string;
  contact_email: string;
  nickname?: string;
  created_at?: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  joined_at: string;
}
