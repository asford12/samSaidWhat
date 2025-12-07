export interface Quote {
  id: string;
  content: string;
  author: string;
  user_id: string;
  created_at: string;
  group_id?: string;
}

export interface Group {
  id: string;
  name: string;
  user_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface Contact {
  id: string;
  user_id: string;
  contact_user_id: string;
  created_at: string;
}
