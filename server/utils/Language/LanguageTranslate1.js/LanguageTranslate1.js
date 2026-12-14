const LanguageTranslate = {
  organization_name_required: {
    Message_en: "organization name is required",
    Message_am: "",
  },
  invalid_organization_naming: {
    Message_en: "invalid organization Naming caracter",
    Message_am: "",
  },
  not_autorized: {
    Message_en: " user is not autorized",
    Message_am: "",
  },
  data_parsing_error: {
    Message_en: "የመረጃ/ዳታ ማግኘት ሂደት ላይ ስህተት አጋጥሟል።",
    Message_en: "Error parsing data.",
  },

  missingName: (Fields, value) => {
    return {
      Message_en: `The ${Fields}, field name ${value === "en" ? "English" : "አማርኛ"}`,
      Message_am: `እባክዎ የ'${Fields}' መስክን በ${lang === "en" ? "እንግሊዝኛ" : "አማርኛ"} ያስገቡ።`,
    };
  },
  description_required: (field, value) => {
    return {
      Message_en: `The ${field} field name ${value === "en" ? "english" : "አማርኛ"}`,
      Message_am: `እባክዎ የ'${Fields}' መስክን በ${lang === "en" ? "እንግሊዝኛ" : "አማርኛ"} ያስገቡ።`,
    };
  },
};

export default LanguageTranslate;
