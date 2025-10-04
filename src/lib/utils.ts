import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const DialogCreate = {
  body: "sm:max-w-md",
  button: "ml-2 focus:outline-none",
  footer: "flex flex-col justify-end gap-2 m-auto",
};
