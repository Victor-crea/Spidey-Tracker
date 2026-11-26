/** Error "esperado" con código HTTP. El errorHandler lo convierte en respuesta JSON. */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}
