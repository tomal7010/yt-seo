import type { ObjectId } from 'mongodb';

export interface SavedVideo {
  _id?: ObjectId | string;
  id: string;
  userId: string;
  videoId: string;
  title: string;
  channelTitle: string;
  channelName?: string;
  thumbnail: string;
  views: number;
  vph: number;
  outlierScore: number;
  publishedAt: string;
  url: string;
  duration?: string;
  likes?: number;
  comments?: number;
  category?: string;
  isShort?: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export type SavedVideoDocument = SavedVideo;
