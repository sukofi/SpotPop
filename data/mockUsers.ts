export interface MockUser {
  id: string;
  name: string;
  avatar: string;
  lat: number;
  lng: number;
  comment: string;
  isActive: boolean;
  timestamp: string;
}

const TOKYO_LAT = 35.6762;
const TOKYO_LNG = 139.6503;

export const mockUsers: MockUser[] = [
  {
    id: '1',
    name: 'Yuki',
    avatar: '😊',
    lat: TOKYO_LAT + 0.008,
    lng: TOKYO_LNG - 0.005,
    comment: 'お茶できる人？',
    isActive: true,
    timestamp: '5分前',
  },
  {
    id: '2',
    name: 'Hana',
    avatar: '🌸',
    lat: TOKYO_LAT - 0.004,
    lng: TOKYO_LNG + 0.009,
    comment: '一緒にランチどう？',
    isActive: true,
    timestamp: '2分前',
  },
  {
    id: '3',
    name: 'Taro',
    avatar: '🎮',
    lat: TOKYO_LAT + 0.003,
    lng: TOKYO_LNG + 0.007,
    comment: 'イベント待機中',
    isActive: false,
    timestamp: '10分前',
  },
  {
    id: '4',
    name: 'Miko',
    avatar: '🎵',
    lat: TOKYO_LAT - 0.007,
    lng: TOKYO_LNG - 0.003,
    comment: 'カフェでまったり中',
    isActive: true,
    timestamp: '1分前',
  },
  {
    id: '5',
    name: 'Kenji',
    avatar: '🏃',
    lat: TOKYO_LAT + 0.010,
    lng: TOKYO_LNG + 0.002,
    comment: 'ランニング仲間募集！',
    isActive: false,
    timestamp: '15分前',
  },
  {
    id: '6',
    name: 'Sora',
    avatar: '📚',
    lat: TOKYO_LAT - 0.002,
    lng: TOKYO_LNG + 0.010,
    comment: '勉強仲間いない？',
    isActive: true,
    timestamp: '3分前',
  },
  {
    id: '7',
    name: 'Rin',
    avatar: '🍜',
    lat: TOKYO_LAT + 0.006,
    lng: TOKYO_LNG - 0.008,
    comment: 'ラーメン食べ行く人！',
    isActive: true,
    timestamp: '8分前',
  },
  {
    id: '8',
    name: 'Daiki',
    avatar: '🎨',
    lat: TOKYO_LAT - 0.009,
    lng: TOKYO_LNG + 0.004,
    comment: 'アート展見に行こう',
    isActive: false,
    timestamp: '20分前',
  },
];
