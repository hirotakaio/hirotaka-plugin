import { gifToSticker } from "./gifResize";

// ---------------------------------------------------------------------------
// ADAPTER: connect this to the upload hook your Valenced plugin API gives you.
// It must run right before attachments are sent, receive the File list, and let
// you replace it. Everything else is done by gifToSticker().
// ---------------------------------------------------------------------------
async function processUploads(files: File[]): Promise<File[]> {
    return Promise.all(
        files.map(async file => {
            const isGif = file.type === "image/gif" || /\.gif$/i.test(file.name);
            if (!isGif) return file;
            try {
                return await gifToSticker(file);
            } catch (e) {
                console.error("[gif-as-sticker] failed, sending original", e);
                return file;
            }
        })
    );
}

export default {
    name: "GIF as Sticker",
    start() {
        // TODO: register processUploads with the pre-send / upload hook here
    },
    stop() {
        // TODO: unregister the hook here
    },
    processUploads
};
