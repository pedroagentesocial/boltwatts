import { siteConfig } from "../config/site";
import type { Dictionary } from "../i18n/config";

export type SocialItem = {
  id: "facebook" | "instagram" | "linkedin" | "youtube";
  label: string;
  href: string;
};

/** Solo las redes que ya tienen enlace real en siteConfig. */
export function socialItems(dict: Dictionary): SocialItem[] {
  return (["facebook", "instagram", "linkedin", "youtube"] as const).flatMap((id) => {
    const href = siteConfig.socialLinks[id];
    return href ? [{ id, label: dict.home.finalCta.socialLabels[id], href }] : [];
  });
}
