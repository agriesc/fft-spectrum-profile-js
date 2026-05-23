import { spectrumProfile } from "../src/index.js";
import { readPpm } from "../src/ppm.js";

const { width, height, rgba } = readPpm("examples/sample.ppm");
const result = spectrumProfile(width, height, rgba);
console.log(result);
