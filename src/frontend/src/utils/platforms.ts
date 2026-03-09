export interface PlatformConfig {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export const PLATFORMS: Record<string, PlatformConfig> = {
  instagram: {
    label: "Instagram",
    color: "#E1306C",
    bgColor: "oklch(0.55 0.22 0 / 0.15)",
    textColor: "oklch(0.78 0.18 10)",
  },
  discord: {
    label: "Discord",
    color: "#5865F2",
    bgColor: "oklch(0.55 0.2 270 / 0.15)",
    textColor: "oklch(0.75 0.2 270)",
  },
  facebook: {
    label: "Facebook",
    color: "#1877F2",
    bgColor: "oklch(0.55 0.18 240 / 0.15)",
    textColor: "oklch(0.7 0.18 240)",
  },
  youtube: {
    label: "YouTube",
    color: "#FF0000",
    bgColor: "oklch(0.55 0.22 25 / 0.15)",
    textColor: "oklch(0.7 0.22 25)",
  },
  twitter: {
    label: "X / Twitter",
    color: "#1DA1F2",
    bgColor: "oklch(0.55 0.15 220 / 0.15)",
    textColor: "oklch(0.75 0.15 220)",
  },
  tiktok: {
    label: "TikTok",
    color: "#FF0050",
    bgColor: "oklch(0.55 0.22 355 / 0.15)",
    textColor: "oklch(0.75 0.22 355)",
  },
  twitch: {
    label: "Twitch",
    color: "#9146FF",
    bgColor: "oklch(0.55 0.22 300 / 0.15)",
    textColor: "oklch(0.75 0.22 300)",
  },
  github: {
    label: "GitHub",
    color: "#FFFFFF",
    bgColor: "oklch(0.55 0.01 275 / 0.15)",
    textColor: "oklch(0.85 0.01 275)",
  },
  linkedin: {
    label: "LinkedIn",
    color: "#0A66C2",
    bgColor: "oklch(0.5 0.18 240 / 0.15)",
    textColor: "oklch(0.7 0.18 230)",
  },
  website: {
    label: "Website",
    color: "#6C63FF",
    bgColor: "oklch(0.55 0.2 290 / 0.15)",
    textColor: "oklch(0.75 0.2 290)",
  },
};

export const PLATFORM_OPTIONS = [
  "instagram",
  "discord",
  "facebook",
  "youtube",
  "twitter",
  "tiktok",
  "twitch",
  "github",
  "linkedin",
  "website",
] as const;

export function getPlatformConfig(platform: string): PlatformConfig {
  return (
    PLATFORMS[platform.toLowerCase()] ?? {
      label: platform || "Custom",
      color: "#6C63FF",
      bgColor: "oklch(0.55 0.2 290 / 0.15)",
      textColor: "oklch(0.75 0.2 290)",
    }
  );
}
