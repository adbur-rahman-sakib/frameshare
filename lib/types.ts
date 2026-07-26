export type Campaign = {
  id: string;
  user_id: string;
  title: string;
  ribbon_url: string;
  created_at: string;
  views: number;
  downloads: number;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  is_admin: boolean;
  is_suspended: boolean;
  created_at: string;
};
