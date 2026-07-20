import type { HubDestination, ServiceId } from "./hub";
import { withBasePath } from "../i18n/config";

export type HomeDivisionFilter = "all" | "residential" | "commercial" | "industrial";
export type HomeDivisionId = Exclude<HomeDivisionFilter, "all">;
export type HomeTagId = "renovation" | "buildout" | "maintenance" | "planning";

export type HomeServiceCard = {
  id: string;
  serviceId: ServiceId;
  division: HomeDivisionId;
  destination: HubDestination;
  image: string;
  tags: HomeTagId[];
};

export const divisionFilters: HomeDivisionFilter[] = ["all", "residential", "commercial", "industrial"];
export const catalogTags: HomeTagId[] = ["renovation", "buildout", "maintenance", "planning"];
const media = (path: string) => withBasePath(path);

export const homeServiceCards: HomeServiceCard[] = [
  {
    id: "residential-remodeling",
    serviceId: "residential-remodeling",
    division: "residential",
    destination: { type: "internal", route: "services", query: { division: "residential" } },
    image: media("/images/opt/residential-remodeling.webp"),
    tags: ["renovation", "planning"],
  },
  {
    id: "home-additions",
    serviceId: "home-additions",
    division: "residential",
    destination: { type: "internal", route: "services", query: { division: "residential" } },
    image: media("/images/opt/home-additions.webp"),
    tags: ["buildout", "planning"],
  },
  {
    id: "maintenance-plans",
    serviceId: "maintenance-plans",
    division: "residential",
    destination: { type: "internal", route: "maintenance" },
    image: media("/images/opt/maintence-plan.webp"),
    tags: ["maintenance", "planning"],
  },
  {
    id: "tenant-buildouts",
    serviceId: "tenant-buildouts",
    division: "commercial",
    destination: { type: "internal", route: "services", query: { division: "commercial" } },
    image: media("/images/opt/tenant-buildots.webp"),
    tags: ["buildout", "planning"],
  },
  {
    id: "office-renovations",
    serviceId: "office-renovations",
    division: "commercial",
    destination: { type: "internal", route: "services", query: { division: "commercial" } },
    image: media("/images/opt/office-renovations.webp"),
    tags: ["renovation", "buildout"],
  },
  {
    id: "project-management",
    serviceId: "project-management",
    division: "commercial",
    destination: { type: "internal", route: "services", query: { division: "commercial" } },
    image: media("/images/opt/project-management.webp"),
    tags: ["planning", "maintenance"],
  },
  {
    id: "facility-upgrades",
    serviceId: "facility-upgrades",
    division: "industrial",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/facilities-upgrades.webp"),
    tags: ["renovation", "maintenance"],
  },
  {
    id: "safety-retrofits",
    serviceId: "safety-retrofits",
    division: "industrial",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/safety-retrofits.webp"),
    tags: ["maintenance", "planning"],
  },
  {
    id: "shutdown-planning",
    serviceId: "shutdown-planning",
    division: "industrial",
    destination: { type: "internal", route: "industrial" },
    image: media("/images/opt/shutdown-planning.webp"),
    tags: ["planning", "buildout"],
  },
];

export const divisionFeaturedCards: Record<HomeDivisionId, string[]> = {
  residential: ["residential-remodeling", "home-additions", "maintenance-plans"],
  commercial: ["tenant-buildouts", "office-renovations", "project-management"],
  industrial: ["facility-upgrades", "safety-retrofits", "shutdown-planning"],
};

export const projectPreviewImages = [
  media("/images/opt/home-additions.webp"),
  media("/images/opt/project-management.webp"),
  media("/images/opt/safety-retrofits.webp"),
] as const;
