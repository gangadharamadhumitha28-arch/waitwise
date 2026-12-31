export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export function errorHandler(err, req, res, next) {
  let { status = 500, message } = err;
  if (err.name === 'ZodError') { status = 400; message = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', '); }
  else if (err.name === 'CastError') { status = 404; message = 'Not found'; }
  else if (err.code === 11000) { status = 409; message = 'Conflict: already exists or already being served'; }
  if (status >= 500) { console.error(err); message = 'Something went wrong'; }
  res.status(status).json({ message });
}
