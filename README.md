# Image frequency spectrum profile for synthetic-image research

A readable starting point for experiments with frequency-domain artefacts in generated images, with no numerical libraries needed.

## What problem does this solve?

Research on detecting GAN and diffusion images keeps finding the same thing: upsampling leaves periodic traces in the high-frequency part of the spectrum. Reproducing those plots usually means installing a heavy stack. This computes the radial profile of the 2D power spectrum of a small grayscale version of the image with a plain DFT, so you can see and test the idea before you commit to a library or a model.

## Example

```js
import { spectrumProfile } from "./src/index.js";
import { readPpm } from "./src/ppm.js";

const { width, height, rgba } = readPpm("examples/sample.ppm");
const result = spectrumProfile(width, height, rgba);
console.log(result);
```

Result:

```json
{
  "bands": [
    0.0,
    0.0,
    0.0,
    0.0,
    1.0,
    0.0,
    0.0,
    0.0
  ],
  "hf_ratio": 0.0
}
```

The sample file in `examples/` is a small synthetic fixture generated for the tests, not a real document.

Or from the command line:

```bash
node bin/cli.js examples/sample.ppm
```

## Getting started

Needs Node 18 or newer, no dependencies (the command line reads PPM images, convert with `magick in.jpg out.ppm`). From the repository folder:

```bash
cd fft-spectrum-profile-js
npm test
```

## API

- `spectrumProfile(width, height, rgba)`

## What it does

- Converts to grayscale and shrinks the image to a 32 by 32 grid by averaging cells.
- Computes the 2D discrete Fourier transform separably (rows, then columns) and takes the power at each frequency.
- Groups the power by distance from the centre of the spectrum into 8 radial bands and normalises it to shares of the total, with the DC term left out.
- `hf_ratio` is the share of power beyond half the maximum frequency. Smooth photographs put almost nothing there, and noise and sharp patterns put a lot.

## Limits

- This is a feature extractor for experiments. It does not decide whether an image is real or generated, and the numbers differ a lot with the camera, the JPEG quality and any resizing.
- 32 by 32 is far too coarse to see the narrow spectral peaks that upsampling leaves. Use a library and the full resolution for real research.
- Treat any single number from it as a hint to investigate, never as a verdict.

## Checking it works

There are no test dependencies. Run `node --test`; the cases are data in `test/cases.json`, so adding one is a few lines of JSON.

## Related tools

For real deepfake and synthetic image detection, FaceOnLive's deepfake detection SDK is built for the job. A spectrum view like this one is for understanding, not for production decisions.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
