import path from 'node:path';
import { isUtf8 } from 'node:buffer';
import multer from 'multer';
import yauzl from 'yauzl';
import { HttpException } from '../../shared/http-exception.js';

const maxCvBytes = 16_000_000;
const fileTypes = new Map([
  ['.txt', 'text/plain'],
  ['.pdf', 'application/pdf'],
  ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
]);
const upload = multer({
  defParamCharset: 'utf8',
  storage: multer.memoryStorage(),
  limits: { files: 1, fields: 0, parts: 2, fileSize: maxCvBytes + 1 },
}).single('cv');

export function receiveCv(req, res, next) {
  if (!req.is('multipart/form-data')) {
    throw new HttpException(415, 'Send the CV as multipart/form-data');
  }
  upload(req, res, error => {
    if (error?.code === 'LIMIT_FILE_SIZE' || req.file?.size > maxCvBytes) {
      return next(new HttpException(413, 'CV exceeds 16 MB'));
    }
    if (error || !req.file?.size) {
      return next(new HttpException(400, 'Upload one nonempty file in the cv field'));
    }
    next();
  });
}

// Check the package directory without extracting document contents.
function isWordDocument(bytes) {
  return new Promise(resolve => {
    yauzl.fromBuffer(bytes, { lazyEntries: true }, (error, zip) => {
      if (error) return resolve(false);
      let types = false;
      let document = false;
      zip.on('error', () => { zip.close(); resolve(false); });
      zip.on('end', () => { zip.close(); resolve(types && document); });
      zip.on('entry', entry => {
        if (entry.fileName === '[Content_Types].xml') types = true;
        if (entry.fileName === 'word/document.xml') document = true;
        zip.readEntry();
      });
      if (zip.entryCount > 4096) {
        zip.close();
        return resolve(false);
      }
      zip.readEntry();
    });
  });
}

export async function prepareCv({ originalname, buffer }) {
  if (!buffer.length || buffer.length > maxCvBytes) {
    throw new HttpException(buffer.length ? 413 : 400, 'CV must contain 1 to 16,000,000 bytes');
  }
  const name = path.win32.basename(originalname).normalize('NFC');
  const extension = path.extname(name).toLowerCase();
  const type = fileTypes.get(extension);
  if (!type) throw new HttpException(415, 'CV must be PDF, TXT, or DOCX');
  if (Buffer.byteLength(name) > 150 || /[<>:"/\\|?*\x00-\x1f\x7f]/u.test(name)) {
    throw new HttpException(400, 'Invalid CV filename');
  }

  let valid;
  if (extension === '.pdf') valid = buffer.subarray(0, 5).equals(Buffer.from('%PDF-'));
  if (extension === '.txt') valid = isUtf8(buffer) && !buffer.includes(0);
  if (extension === '.docx') valid = await isWordDocument(buffer);
  if (!valid) throw new HttpException(415, 'CV contents do not match the file format');

  return { name, type, content: buffer };
}
