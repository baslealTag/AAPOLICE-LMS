const mongoose = require("mongoose");
const { StatusCodes } = require("http-status-codes");

const isValidString = (str) => typeof str === "string" && str.trim().length > 0;

const LANGUAGES = [en, am];

const createOrganiization = async (req, res) => {
  try {
    const requesterId = req?.user?.id || req?.user?._id;

    if (!requesterId || !mongoose.isValidObjectId(requesterId)) {
      return res.status(StatusCodes.UNAUTHORIZED).json(not_autorized);
    }

    const fields = req?.formFields || {};

    const name = fields?.name?.[0];
    const parentOrg = fields?.parentOrg?.[0];
    const description = fields?.description?.[0];
    const status = fields?.status?.[0];
    const isBranch = fields?.isBranch?.[0];

    if (!name) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json(organization_name_required);
    }
    let parsedName;
    try {
      parsedName = typeof name === "object" ? name : JSON.parse(name);
    } catch (error) {
      return res.status(StatusCodes.BAD_REQUEST).json(data_parsing_error);
    }

    if (
      !parsedName ||
      typeof parsedName !== "object" ||
      Array.isArray(parsedName)
    ) {
      return res
        .status(StatusCodes.BAD_GATEWAY)
        .json(organization_name_required);
    }

    const normalizeName = {};

    for (const lang of LANGUAGES) {
      const val = parsedName[lang];

      if (!isValidString(val)) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json(missingName("fields", lang));
      }

      normalizeName[lang] = val.trim();
    }
    name = normalizeName;

    if (!description) {
      return res.status(StatusCodes.BAD_REQUEST).json(description_required);
    }
    let parsedDesciption;

    try {
      parsedDesciption =
        typeof description === "object" ? description : JSON.parse(description);
    } catch (error) {
      return res.status(StatusCodes.BAD_REQUEST).json(date_parssing_error);
    }

    if(!parsedDesciption || parsedDesciption !== "object" || Array.isArray(parsedDesciption)){
      return res.status(StatusCodes.BAD_REQUEST).json(no_decription_provided)
    }

    for (const des of LANGUAGES) {
      const value = description[des];

      if (!isValidString(value)) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json(description_required("university description ", value));
      }
    }
  } catch (err) {
    console.log("error in creating organization ", err);
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "error in creating organization" });
  }
};
