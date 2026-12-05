// Resizes a GIF file to sticker size: fits inside 320x320 (aspect ratio kept,
// transparent padding) and stays under 512 KB.
// Needs: npm i gifuct-js gifenc
import { parseGIF, decompressFrames } from "gifuct-js";
import { GIFEncoder, quantize, applyPalette } from "gifenc";

export const STICKER_SIZE = 320;
export const MAX_BYTES = 512 * 1024;

interface Frame {
    data: Uint8ClampedArray; // RGBA, STICKER_SIZE x STICKER_SIZE
    delay: number;
}

async function decodeFrames(buf: ArrayBuffer): Promise<Frame[]> {
    const gif = parseGIF(buf);
    const raw = decompressFrames(gif, true);
    const w = gif.lsd.width;
    const h = gif.lsd.height;

    // Full-size canvas the frames are composed on
    const full = document.createElement("canvas");
    full.width = w;
    full.height = h;
    const fctx = full.getContext("2d", { willReadFrequently: true })!;

    // Output canvas at sticker size
    const out = document.createElement("canvas");
    out.width = out.height = STICKER_SIZE;
    const octx = out.getContext("2d", { willReadFrequently: true })!;

    const scale = Math.min(STICKER_SIZE / w, STICKER_SIZE / h);
    const dw = Math.round(w * scale);
    const dh = Math.round(h * scale);
    const dx = Math.floor((STICKER_SIZE - dw) / 2);
    const dy = Math.floor((STICKER_SIZE - dh) / 2);

    const patch = document.createElement("canvas");
    const pctx = patch.getContext("2d")!;
    const frames: Frame[] = [];

    for (const f of raw) {
        const { left, top, width, height } = f.dims;
        patch.width = width;
        patch.height = height;
        pctx.putImageData(new ImageData(new Uint8ClampedArray(f.patch), width, height), 0, 0);
        fctx.drawImage(patch, left, top);

        octx.clearRect(0, 0, STICKER_SIZE, STICKER_SIZE);
        octx.imageSmoothingQuality = "high";
        octx.drawImage(full, 0, 0, w, h, dx, dy, dw, dh);
        frames.push({
            data: octx.getImageData(0, 0, STICKER_SIZE, STICKER_SIZE).data,
            delay: f.delay || 40
        });

        // disposal: 2 = clear the area, 3 = restore previous (treated as clear)
        if (f.disposalType === 2 || f.disposalType === 3) fctx.clearRect(left, top, width, height);
    }
    return frames;
}

function encode(frames: Frame[], colors: number, step: number): Uint8Array {
    const enc = GIFEncoder();
    for (let i = 0; i < frames.length; i += step) {
        const { data, delay } = frames[i];
        const palette = quantize(data, colors, { format: "rgba4444", oneBitAlpha: true });
        const index = applyPalette(data, palette, "rgba4444");
        const tIndex = palette.findIndex(c => c[3] === 0);
        enc.writeFrame(index, STICKER_SIZE, STICKER_SIZE, {
            palette,
            delay: delay * step,
            transparent: tIndex >= 0,
            transparentIndex: tIndex >= 0 ? tIndex : 0,
            repeat: 0
        });
    }
    enc.finish();
    return enc.bytes();
}

export async function gifToSticker(file: File): Promise<File> {
    const frames = await decodeFrames(await file.arrayBuffer());

    // Try bigger quality first, then shrink until it fits under 512 KB
    const attempts: [number, number][] = [[256, 1], [128, 1], [64, 1], [128, 2], [64, 2], [32, 3]];
    let bytes = encode(frames, 256, 1);
    for (const [colors, step] of attempts) {
        bytes = encode(frames, colors, step);
        if (bytes.length <= MAX_BYTES) break;
    }
    return new File([bytes], file.name.replace(/\.gif$/i, "") + "-sticker.gif", { type: "image/gif" });
}
