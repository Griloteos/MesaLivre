import { create } from "zustand";

export interface PlayerProfile {
  guestId: string;
  nickname: string;
  avatarId: string;
}

export const AVATARS = [
  { id: "fox", emoji: "🦊", label: "Raposa" },
  { id: "dragon", emoji: "🐲", label: "Dragão" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "lion", emoji: "🦁", label: "Leão" },
  { id: "owl", emoji: "🦉", label: "Coruja" },
  { id: "robot", emoji: "🤖", label: "Robô" },
  { id: "alien", emoji: "👾", label: "Alien" },
  { id: "wizard", emoji: "🧙", label: "Mago" },
];

interface PlayerStore extends PlayerProfile {
  isLoaded: boolean;
  setNickname: (nickname: string) => void;
  setAvatarId: (avatarId: string) => void;
  initialize: () => void;
}

function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const STORAGE_KEYS = {
  GUEST_ID: "mesalivre_guest_id",
  NICKNAME: "mesalivre_nickname",
  AVATAR_ID: "mesalivre_avatar_id",
};

export const usePlayerStore = create<PlayerStore>((set) => ({
  guestId: "",
  nickname: "",
  avatarId: "fox",
  isLoaded: false,

  initialize: () => {
    if (typeof window === "undefined") return;

    let guestId = localStorage.getItem(STORAGE_KEYS.GUEST_ID);
    if (!guestId) {
      guestId = generateUUID();
      localStorage.setItem(STORAGE_KEYS.GUEST_ID, guestId);
    }

    const savedNickname = localStorage.getItem(STORAGE_KEYS.NICKNAME) || "";
    const savedAvatarId = localStorage.getItem(STORAGE_KEYS.AVATAR_ID) || "fox";

    set({
      guestId,
      nickname: savedNickname,
      avatarId: savedAvatarId,
      isLoaded: true,
    });
  },

  setNickname: (nickname: string) => {
    const cleanName = nickname.slice(0, 24);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.NICKNAME, cleanName);
    }
    set({ nickname: cleanName });
  },

  setAvatarId: (avatarId: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.AVATAR_ID, avatarId);
    }
    set({ avatarId });
  },
}));
