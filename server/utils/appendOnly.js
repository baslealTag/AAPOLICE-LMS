// Makes a schema refuse every change to a saved record. Corrections are new
// records that point at the old one.
//
// openStatuses: for a record that is finished later, such as a PDF still being
// made. While its saved status is one of these it can be changed, but only
// with save(). Every update and delete query is still refused.
const appendOnly = (schema, label, openStatuses = []) => {
  const refuse = () => {
    throw new Error(`${label} cannot be changed or deleted`);
  };
  // The status in the database, not the one just assigned.
  const remember = (record) => {
    record.$locals.savedStatus = record.status;
  };
  schema.post("init", remember);
  schema.post("save", remember);
  schema.pre("save", function () {
    if (!this.isNew && !openStatuses.includes(this.$locals.savedStatus)) {
      refuse();
    }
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
