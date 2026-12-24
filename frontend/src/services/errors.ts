// Message used when the API cannot be reached; the UI translates it by comparing against this constant.
export const NETWORK_ERROR = 'Cannot reach the server.'

// Error from the API. `code` is a stable identifier (e.g. "captcha_failed") that the UI translates.
export class ApiError extends Error {
  code?: string
  constructor(message: string, code?: string) { super(message); this.code = code }
}
