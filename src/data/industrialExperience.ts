import type { ServiceId } from "./hub";
import { destinationUrls } from "../config/destinationUrls";
import type { HubDestination } from "./hub";
import { withBasePath } from "../i18n/config";

export type IndustrialTagId = "upgrades" | "structural" | "repair" | "coordination";
export type IndustrialSortId = "popular" | "az";

export type IndustrialCapability = {
  id: string;
  serviceId: ServiceId;
  destination: HubDestination;
  image: string;
  tags: IndustrialTagId[];
  popularity: number;
};

export const industrialTagFilters: IndustrialTagId[] = ["upgrades", "structural", "repair", "coordination"];
export const industrialSortOptions: IndustrialSortId[] = ["popular", "az"];
const media = (path: string) => withBasePath(path);

export const industrialCapabilities: IndustrialCapability[] = [
  {
    id: "facility-upgrades",
    serviceId: "facility-upgrades",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/facilities-upgrades.webp"),
    tags: ["upgrades", "coordination"],
    popularity: 10,
  },
  {
    id: "structural-modifications",
    serviceId: "safety-retrofits",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/safety-retrofits.webp"),
    tags: ["structural", "upgrades"],
    popularity: 8,
  },
  {
    id: "equipment-foundations",
    serviceId: "facility-upgrades",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/Facility-access-upgrade.webp"),
    tags: ["structural", "coordination"],
    popularity: 9,
  },
  {
    id: "industrial-retrofits",
    serviceId: "safety-retrofits",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/Portfolio-coordination-cycle.webp"),
    tags: ["upgrades", "repair"],
    popularity: 7,
  },
  {
    id: "site-repairs",
    serviceId: "shutdown-planning",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/shutdown-planning.webp"),
    tags: ["repair", "coordination"],
    popularity: 6,
  },
  {
    id: "industrial-coordination",
    serviceId: "project-management",
    destination: { type: "external", url: destinationUrls.industrial.coordination },
    image: media("/images/opt/project-management.webp"),
    tags: ["coordination", "upgrades"],
    popularity: 5,
  },
];

export const industrialProjectPreviewImages = [
  media("/images/opt/Office-modernization-wave.webp"),
  media("/images/opt/Tenant-space-alignment.webp"),
  media("/images/opt/office-renovations.webp"),
  media("/images/opt/Facility-access-upgrade.webp"),
] as const;
