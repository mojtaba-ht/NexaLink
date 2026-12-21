
import multer from "multer";
import path from "path";
import crypto from "crypto";

// Configure where uploaded images will be stored
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/");
    },

    //giving unique names for uploaded images
    filename: (req, file, cb) => {
        const uniqueName = crypto.randomUUID();
        const extension = path.extname(file.originalname).toLowerCase();

        cb(null, `${uniqueName}${extension}`);
    }
});

// Allow only image files
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG, and WEBP images are allowed."));
    }
};

// Configure upload limits for profile pictures
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Allow only PDF files for CV uploads
const cvFileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (file.mimetype === "application/pdf" && extension === ".pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed for CV uploads."));
    }
};

// Configure CV upload (maximum 10 MB)
export const uploadCV = multer({
    storage,
    fileFilter: cvFileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

export default upload;