export type Plate = "rest" | "smirk" | "press" | "teeth" | "ee" | "ah" | "oh" | "oo" | "fv";
export type Expression = {
  gaze: [number, number];
  lid: number;
  left: number;
  right: number;
  mouth: Plate;
};
