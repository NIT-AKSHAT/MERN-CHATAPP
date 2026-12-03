
import ImageKit, {toFile} from "@imagekit/nodejs";
import "dotenv/config";

// Created lazily so the server can start even when IMG_KIT_KEY is not set.
let imagekit = null;
function getImageKit(){
    if(!imagekit){
        imagekit = new ImageKit({ privateKey: process.env.IMG_KIT_KEY });
    }
    return imagekit;
}

function hasImageKitConfig(){
    return Boolean(process.env.IMG_KIT_KEY);
}

function createFileName(originalName = "upload"){
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");

    return `chat-${Date.now()}-${safeName}`;
}

async function uploadChatMedia(file){
    const fileName = createFileName(file.originalname);

    const result = await getImageKit().files.upload({
        file: await toFile(file.buffer, fileName, {
            type: file.mimetype
        }),
        fileName,
        folder: "/chat",
    });

    return result.url;
}

export {uploadChatMedia, hasImageKitConfig};
