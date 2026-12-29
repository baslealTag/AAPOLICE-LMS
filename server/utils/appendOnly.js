// Makes a schema refuse every change to a saved record. Corrections are new
// records that point at the old one.
const appendOnly = (schema, label) => {
  const refuse = () => {
    throw new Error(`${label} cannot be changed or deleted`);
  };
  schema.pre("save", function () {
    if (!this.isNew) refuse();
  });
  schema.pre(
    [
      "updateOne",
      "updateMany",
      "replaceOne",
      "findOneAndUpdate",
      "findOneAndReplace",
      "deleteOne",
      "deleteMany",
      "findOneAndDelete",
    ],
    refuse,
  );
  schema.pre(["updateOne", "deleteOne"], { document: true, query: false }, refuse);
};

module.exports = { appendOnly };
