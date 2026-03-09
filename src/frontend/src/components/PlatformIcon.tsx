import { Globe } from "lucide-react";
import {
  SiDiscord,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiLinkedin,
  SiTiktok,
  SiTwitch,
  SiX,
  SiYoutube,
} from "react-icons/si";

interface PlatformIconProps {
  platform: string;
  size?: number;
  className?: string;
}

export function PlatformIcon({
  platform,
  size = 20,
  className = "",
}: PlatformIconProps) {
  const p = platform.toLowerCase();

  const props = { size, className };

  switch (p) {
    case "instagram":
      return <SiInstagram {...props} />;
    case "discord":
      return <SiDiscord {...props} />;
    case "facebook":
      return <SiFacebook {...props} />;
    case "youtube":
      return <SiYoutube {...props} />;
    case "twitter":
      return <SiX {...props} />;
    case "tiktok":
      return <SiTiktok {...props} />;
    case "twitch":
      return <SiTwitch {...props} />;
    case "github":
      return <SiGithub {...props} />;
    case "linkedin":
      return <SiLinkedin {...props} />;
    default:
      return <Globe size={size} className={className} />;
  }
}
