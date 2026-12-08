import { HttpException } from './http-exception.js';

export function notImplemented() {
  throw new HttpException(501, 'Endpoint not implemented');
}
