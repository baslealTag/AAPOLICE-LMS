// Model field shape only. Required languages are checked by controllers.
const multilingual = {
  am: { type: String, trim: true },
  en: { type: String, trim: true },
};

const multilingualRequired = {
  am: { type: String, required: true, trim: true }, // Amharic
  en: { type: String, required: true, trim: true }, // English
};

const multilingualOptional = {
  am: { type: String, required: false, trim: true }, // Amharic
  en: { type: String, required: false, trim: true }, // English
};

module.exports = {
  multilingual,
  multilingualRequired,
  multilingualOptional,
};
