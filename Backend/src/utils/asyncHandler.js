/** Envuelve un handler async para mandar cualquier error al errorHandler (evita try/catch repetidos). */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
