import apartment from "@/assets/project-apartment.jpg";
import fnb from "@/assets/project-fnb.jpg";
import hydroponic from "@/assets/project-hydroponic.jpg";
import water from "@/assets/project-water.jpg";
import trucks from "@/assets/project-trucks.jpg";
import clinic from "@/assets/project-clinic.jpg";
import coffee from "@/assets/project-coffee.jpg";
import retail from "@/assets/project-retail.jpg";

export const projectImages = {
  apartment,
  fnb,
  hydroponic,
  water,
  trucks,
  clinic,
  coffee,
  retail,
} as const;

export type ImageKey = keyof typeof projectImages;

export function projectImage(key: ImageKey): string {
  return projectImages[key] ?? apartment;
}
