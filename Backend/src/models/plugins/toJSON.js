/** Respuesta limpia: _id -> id, sin __v ni contraseña. `extra` permite ajustes por modelo. */
export function applyToJSON(schema, extra) {
  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.password;
      if (extra) extra(ret);
      return ret;
    },
  });
}
