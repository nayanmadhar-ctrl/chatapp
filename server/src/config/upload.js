import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadRoot = path.join(__dirname, '../../uploads');

['avatars', 'posts'].forEach((dir) => {
  const p = path.join(uploadRoot, dir);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

const storage = (subfolder) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(uploadRoot, subfolder)),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
    },
  });

export const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.m4v', '.ogv', '.3gp'];
export const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.heic', '.heif'];

const imageVideoFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isImage = (file.mimetype && file.mimetype.startsWith('image/')) || IMAGE_EXTENSIONS.includes(ext);
  const isVideo = (file.mimetype && file.mimetype.startsWith('video/')) || VIDEO_EXTENSIONS.includes(ext);

  if (isImage || isVideo) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file format. Please upload an image or video file.'));
  }
};

export const uploadAvatar = multer({
  storage: storage('avatars'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isImage = (file.mimetype && file.mimetype.startsWith('image/')) || IMAGE_EXTENSIONS.includes(ext);
    if (isImage) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for profile pictures.'));
    }
  },
});

export const uploadPostMedia = multer({
  storage: storage('posts'),
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter: imageVideoFilter,
});

export function publicUploadPath(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}
