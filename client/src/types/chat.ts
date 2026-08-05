export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  status_message: string | null;
  is_online: boolean;
  last_seen: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id?: string | null;
  room?: string | null;
  content: string;
  created_at: string;
  read_at?: string | null;
  sender?: Partial<Profile>;
  recipient?: Partial<Profile>;
}

export interface Conversation {
  user: Profile;
  lastMessage?: Message;
  unreadCount?: number;
}

export type ChatMode = 'general' | 'private';

export interface TypingUser {
  id: string;
  username: string;
}
