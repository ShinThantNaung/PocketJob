import { STATUS_CODES } from 'node:http';

export class HttpException extends Error {
  constructor(status, message) {
    if (!Number.isInteger(status) || status < 400 || status > 599) {
      throw new RangeError('HTTP exception status must be an integer from 400 to 599');
    }

    super(message ?? STATUS_CODES[status] ?? 'Request failed');
    this.name = 'HttpException';
    this.status = status;
  }
}
