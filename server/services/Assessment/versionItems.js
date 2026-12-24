// Every item of an AssessmentVersion, section by section, in the order of the
// sections. Items live in sections[].items; there is no list of all of them.
const versionItems = ({ sections }) => sections.flatMap(({ items }) => items);

module.exports = { versionItems };
