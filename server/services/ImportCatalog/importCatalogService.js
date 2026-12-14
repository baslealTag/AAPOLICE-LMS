const ImportTargetModel = require("../../models/ImportTarget/ImportTargetModel");
const ImportTemplateModel = require("../../models/ImportTemplate/ImportTemplateModel");

const normalizedLabel = (value) =>
  String(value ?? "")
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[\s_\-]+/g, "");

const listPublishedTargets = (tenantId) => {
  if (!tenantId) throw new Error("A trusted tenantId is required");
  return ImportTargetModel.find({ tenantId, status: "published" })
    .sort({ "name.en": 1, code: 1, version: -1 })
    .lean();
};

const getPublishedTemplateCatalog = async ({ tenantId, templateId }) => {
  if (!tenantId) throw new Error("A trusted tenantId is required");
  if (!templateId) return null;
  const template = await ImportTemplateModel.findOne({
    _id: templateId,
    tenantId,
    status: "published",
  }).lean();
  if (!template) return null;

  const target = await ImportTargetModel.findOne({
    _id: template.targetId,
    tenantId,
    status: "published",
  }).lean();
  if (!target) return null;

  return { template, target };
};

// Suggestions are only UI hints; users must confirm them before publication.
const suggestMappings = (headers, target) => {
  const fields = target?.fields ?? [];
  return headers.map((column) => {
    const normalizedColumn = normalizedLabel(column);
    const matches = normalizedColumn
      ? fields.filter((field) =>
          [field.label?.en, field.label?.am, ...(field.headerAliases ?? [])].some(
            (candidate) => normalizedLabel(candidate) === normalizedColumn,
          ),
        )
      : [];
    return {
      column,
      fieldKey: matches.length === 1 ? matches[0].key : null,
      candidates: matches.map((field) => field.key),
      matchType:
        matches.length === 1
          ? "suggested"
          : matches.length > 1
            ? "ambiguous"
            : "unmatched",
    };
  });
};

const validateMappings = (mappings, target, mode = "create") => {
  const errors = [];
  const fields = new Map((target?.fields ?? []).map((field) => [field.key, field]));
  const seenColumns = new Set();
  const seenFields = new Set();

  if (!["create", "update", "upsert"].includes(mode)) {
    errors.push({ code: "invalid_mode" });
  }

  if (!target || !Array.isArray(mappings) || mappings.length === 0) {
    return { valid: false, errors: [{ code: "missing_mappings" }] };
  }

  for (const mapping of mappings) {
    const column = String(mapping.column ?? "").trim();
    const fieldKey = String(mapping.fieldKey ?? "").trim().toLowerCase();
    const normalizedColumn = normalizedLabel(column);

    if (!normalizedColumn) errors.push({ code: "missing_column", fieldKey });
    if (!fields.has(fieldKey)) {
      errors.push({ code: "unknown_field", fieldKey });
    } else if (
      mode !== "update" &&
      fields.get(fieldKey).requiredOnCreate &&
      mapping.required !== true
    ) {
      errors.push({ code: "required_mapping_not_required", fieldKey });
    }
    if (seenColumns.has(normalizedColumn)) {
      errors.push({ code: "duplicate_column", column });
    }
    if (seenFields.has(fieldKey)) {
      errors.push({ code: "duplicate_field", fieldKey });
    }
    seenColumns.add(normalizedColumn);
    seenFields.add(fieldKey);
  }

  if (mode !== "update") {
    for (const field of fields.values()) {
      if (field.requiredOnCreate && !seenFields.has(field.key)) {
        errors.push({ code: "required_field_unmapped", fieldKey: field.key });
      }
    }
  }

  return { valid: errors.length === 0, errors };
};

module.exports = {
  listPublishedTargets,
  getPublishedTemplateCatalog,
  suggestMappings,
  validateMappings,
};
