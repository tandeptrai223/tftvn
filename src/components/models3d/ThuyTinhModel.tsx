import { Guardian } from "./Guardians";
import type { HeroModelProps } from "./types";
export const ThuyTinhModel = (props: HeroModelProps) => (
  <Guardian {...props} water={true} />
);
