const responselanguage = {
  invalid_request: {
    Message_am: "የተሳሳተ ጥያቄ",
    Message_en: "Invalid request",
  },
  excess_request: {
    Message_am: "ከመጠን በላይ የበዙ ሪክዌስቶችን (ጥያቄዎችን) ስላስገቡ ሲስተሙን ከመጠቀም ለጊዜው ታግደዋል።",
    Message_en: "You are banned from using this system due to excess requests.",
  },
  maximum_request_limit: {
    Message_am:
      "መጠን በላይ የበዙ ሪክዌስቶችን (ጥያቄዎችን) ስላስገቡ ሲስተሙን ከመጠቀም ለጊዜው ታግደዋል ፤ እባክዎን ከጥቂት ደቂቃዎች በኋላ ይሞክሩ።",
    Message_en:
      "You have exceeded your maximum request limit, please try again after few minutes.",
  },
  error_requesting: {
    Message_am: "የጥያቄ ሂደት ላይ ስህተት አጋጥሟል ፤ እባክዎ እንደገና ይሞክሩ።",
    Message_en: "An error occurred while processing your request.",
  },
  error_requesting_permission: {
    Message_am: "የፍቃድ ጥያቄ ሂደት ላይ ስህተት አጋጥሟል ፤ እባክዎ እንደገና ይሞክሩ።",
    Message_en: "An error occurred while requesting permission.",
  },
  authorization_not_provided: {
    Message_am: "ፍቃድ አልተሰጠም ፤ እባክዎ ወደ መተግበሪያው ይግቡ።",
    Message_en: "Authorization not provided. Please log in.",
  },
  authorization_expired: {
    Message_am: "ፍቃድዎ ጊዜው አልፎበታል ፤ እባክዎ እንደገና ይግቡ።",
    Message_en: "Authorization expired. Please log in again.",
  },
  not_authorized: {
    Message_am: "ይህንን መረጃ ማግኘት አልተፈቀደሎትም።",
    Message_en: "Not authorized to access this data.",
  },
  user_not_authorized: {
    Message_am: "ይህንን ተግባር ለመፍጸም የሚያስችል ፍቃድ የሎትም።",
    Message_en: "You do not have permission to perform this action.",
  },
  user_login_inactive: (fullname) => {
    return {
      Message_am: `የዚህ ተጠቃሚ (${fullname}) መለያ በአሁኑ ወቅት ከሲስተም ታግዷል።`,
      Message_en: `This user (${fullname}) is currently inactive.`,
    };
  },
  user_login_deactivate: {
    Message_am: `የዚህ ተጠቃሚ መለያ በአሁኑ ወቅት ከሲስተም ታግዷል።`,
    Message_en: `This user is currently inactive.`,
  },
  user_group_not_found: {
    Message_am: "የዚህ ተጠቃሚ ቡድን አልተገኘም።",
    Message_en: "The user group is not found.",
  },
  user_group_inactive: {
    Message_am:
      "የዚህ ተጠቃሚ ቡድን በአሁኑ ወቅት ከሲስተም ታግዷል ፤ ሰለዚህ ተጠቃሚው ወደ ሲስተም መግባት አይችልም።",
    Message_en:
      "This user's group is currently inactive and restricts the user from logging into the system.",
  },
  user_organization_required: {
    Message_am: "እባክዎ የዚህን ተጠቃሚ ተቋም ያስገቡ።",
    Message_en: "The user organization needs to be provided.",
  },
  user_organization_not_found: {
    Message_am: "የዚህ ተጠቃሚ ተቋም አልተገኘም።",
    Message_en: "The user organization is not found.",
  },
  user_organization_inactive: {
    Message_am:
      "የዚህ ተጠቃሚ ተቋም በአሁኑ ወቅት ከሲስተም ታግዷል ፤ ሰለዚህ ተጠቃሚው ወደ ሲስተም መግባት አይችልም።",
    Message_en:
      "This user's organization is currently inactive and restricts the user from logging into the system.",
  },
  user_account_not_found: {
    Message_am: "የዚህ ተጠቃሚ መለያ አልተገኘም።",
    Message_en: "The user's account not found.",
  },
  user_must_change_password: {
    Message_am: "ተጠቃሚው ምንም አይነት ነገሮችን ከመፈጸሙ በፊት ፤ የይለፍ ቃል ማሻሻያ ማድረግ አለበት።",
    Message_en: "User must change password before performing any activities.",
  },
  user_password_change_issue: {
    Message_am: "የይለፍ ቃል ለውጥ አድርገዋል ፤ እባክዎ ደግመው ይግቡ።",
    Message_en: "Your password was changed recently. Please log in again.",
  },
  user_fullname_required: {
    Message_am: "የተጠቃሚው ሙሉ ስም ያስፈልጋል።",
    Message_en: "The fullname of the user is required.",
  },
  user_email_required: {
    Message_am: "የተጠቃሚው ኢሜይል ያስፈልጋል።",
    Message_en: "The email of the user is required.",
  },
  user_password_required: {
    Message_am: "የተጠቃሚው የይለፍ ቃል ያስፈልጋል።",
    Message_en: "The user's password is required.",
  },
  user_phone_required: {
    Message_am: "የተጠቃሚው ስልክ ቁጥር ያስፈልጋል።",
    Message_en: "The phone of the user is required.",
  },
  user_gender_required: {
    Message_am: "የተጠቃሚው ጾታ ያስፈልጋል።",
    Message_en: "The gender of the user is required.",
  },
  user_superadmin_required: {
    Message_am: "ተጠቃሚው የሲስተም ዋና ተቆጣጣሪ ነው?",
    Message_en: "Is the user a super admin?",
  },
  user_position_required: {
    Message_am: "የተጠቃሚው የስራ ድርሻ ያስፈልጋል።",
    Message_en: "The position of the user is required.",
  },
  user_group_required: {
    Message_am: "የተጠቃሚው የቡድን ምደባ ያስፈልጋል።",
    Message_en: "The user's group is required.",
  },
  user_email_duplicate: (email) => {
    return {
      Message_am: `በዚህ ኢሜይል ${email} አድራሻ መለያ ተከፍቷል ፤ እባክዎን በሌላ የኢሜይል አድራሻ ይሞክሩ።`,
      Message_en: `An account with this email address (${email}) already exists.`,
    };
  },
  user_emailspace_format: (email) => {
    return {
      Message_am: `የተጠቃሚዎች ኢሜይል ${email} አድራሻ በመካከሉ ምንም አይነት ክፍተት (Space) ሊኖረው አይገባም።`,
      Message_en: `The email field ${email} cannot contain any spaces.`,
    };
  },
  user_email_format: (email) => {
    return {
      Message_am: `የተጠቃሚው ኢሜይል ${email} አድራሻ አግባብ ያልሆነ ቅርጸት አለው።`,
      Message_en: `The user's email field ${email} has an invalid format.`,
    };
  },
  user_email_format_invalid: {
    Message_am: "የኢሜይል አድራሻው ልክ ያልሆነ ነው።",
    Message_en: "The email address is invalid.",
  },
  user_phone_duplicate: (phone) => {
    return {
      Message_am: `በዚህ ስልክ ቁጥር ${phone} አድራሻ መለያ ተከፍቷል ፤ እባክዎን በሌላ የስልክ ቁጥር ይሞክሩ።`,
      Message_en: `An account with this phone number (${phone}) already exists.`,
    };
  },
  user_phone_format: (phone) => {
    return {
      Message_am: `የተጠቃሚው ስልክ ቁጥር ${phone} የተሳሳተ ነው። እባክዎ በትክክል የስልክ ቁጥሩን ያስገቡ።`,
      Message_en: `Invalid phone number ${phone}. Please enter a valid Ethiopian number.`,
    };
  },
  user_emailpassword_required: {
    Message_am: "ወደ ሲስተሙ ለመግባት ኢሜይል እና የይለፍ ቃል ያስገቡ።",
    Message_en: "The email and password fields are required to login.",
  },
  user_invalid_gender: {
    Message_am: "ወንድ ወይም ሴት ብለው ትክክለኛውን ጾታ ይምረጡ።",
    Message_en: "Please enter a valid gender type. Either male or female.",
  },
  user_invalid_supadmin: {
    Message_am: "እባክዎ ተጠቃሚው ዋና ተቆጣጣሪ ነው / አይደለም ለሚለው ጥያቄ ትክክለኛውን መልስ ያስገቡ።",
    Message_en:
      "Please enter a valid response on whether or not the user is a super admin?",
  },
  user_invalid_id: {
    Message_am: "የተሳሳተ ተጠቃሚ",
    Message_en: "Invalid User",
  },
  user_additionalprms_notfound: {
    Message_am: "እባክዎ ለተጠቃሚው የሚሰጡ ተጨማሪ ፍቃዶችን ይዘርዝሩ።",
    Message_en:
      "Please select list of additionally assigned permission for the user.",
  },
  user_additionalprms_invalid: {
    Message_am: "እባክዎ ለሚጨመሩ ፍቃዶች ትክክለኛውን ቅርጸት ተከትለው ያስገቡ።",
    Message_en: "Please enter a valid additional permissions list.",
  },
  user_restrictedprms_invalid: {
    Message_am: "እባክዎ ለሚታገዱ ፍቃዶች ትክክለኛውን ቅርጸት ተከትለው ያስገቡ።",
    Message_en: "Please enter a valid restricted permissions list.",
  },
  user_strong_password: {
    Message_am:
      "ያስገቡት የይለፍ ቃል ከስምንት (8) ፊደላት የሚበልጥ ፣ አንድ small letter ፣ አንድ capital letter  ፣ አንድ ቁጥር እና አንድ ልዩ ቁምፊ ያስገቡ። በዚህ መልኩ ጠንካራ የይለፍ ቃል ይፍጠሩ።",
    Message_en:
      "Password must be at least 8 characters long, contain at least one lowercase letter, one uppercase letter, one number, and one special character.",
  },
  user_created_success: (fullname) => {
    return {
      Message_am: `የተጠቃሚዎች መለያ ለ ${fullname} በተሳካ ሁኔታ ተከፍቷል።`,
      Message_en: `The user account for ${fullname} is created successfully.`,
    };
  },
  user_updated_success: (fullname) => {
    return {
      Message_am: `የተጠቃሚዎች መለያ ለ ${fullname} በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `The user account for ${fullname} is updated successfully.`,
    };
  },
  user_login_failed: {
    Message_am: "ልክ ያልሆነ መረጃ አስገብተዋል። በድጋሚ ትክክለኛውን መረጃ አስገብተው ይሞክሩ።",
    Message_en: "Invalid credential. Please try again.",
  },
  user_login_success: {
    Message_am: "በተሳካ ሁኔታ ገብተዋል።",
    Message_en: "Successfully logged in",
  },
  user_logout_success: {
    Message_am: "በተሳካ ሁኔታ ወጥተዋል።",
    Message_en: "Logged out successfully",
  },
  user_lockout_time: (remainingTime) => {
    return {
      Message_am: `ከሲስተም ለጥቂት ደቂቃዎች ታግድዋል። ከ ${remainingTime} ሰከንዶች ቡኃላ ይሞክሩ።`,
      Message_en: `You are temporarily locked out. Try again in ${remainingTime} seconds.`,
    };
  },
  user_passwordchange_failure: (fullname) => {
    return {
      Message_am: `ተጠቃሚ ${fullname} የይለፍ ቃል ቀይረዋል ወይም ገና ወደ መተግበሪያው አልገቡም።`,
      Message_en: `${fullname} has already changed their password or is still expected to login.`,
    };
  },
  user_passwordsuccess_changed: (fullname) => {
    return {
      Message_am: `ውድ ተጠቃሚያችን ${fullname} ፤ የይለፍ ቃሎትን በተሳካ ሁኔታ ቀይረዋል።`,
      Message_en: `Dear ${fullname}, you have successfully changed your password.`,
    };
  },
  user_password_reset_failed: (fullname) => {
    return {
      Message_am: `የተጠቃሚውን ${fullname} ይለፍ ቃል ለመቀየር የተደረገው ሙከራ አልተሳካም።`,
      Message_en: `The attempt to change user's ${fullname} password was unsuccessful.`,
    };
  },
  user_password_reset: {
    Message_am: "የይለፍ ቃሉ በተሳካ ሁኔታ ተቀይሯል።",
    Message_en: "The password has been reset successfully.",
  },
  user_haschanged_password: {
    Message_am: `አንድ ተጠቃሚ የይለፍ ቃል መርሳት ጥያቄ ከማቅረቡ በፊት በመተግበሪያው መታወቅ አለበት።`,
    Message_en: `A user must be recognized by the system before submitting a forget password request.`,
  },
  user_provide_password: (fullname) => {
    return {
      Message_am: `እባክዎ ${fullname} ፤ አዲሱን የይለፍ ቃሎትን ያስገቡ።`,
      Message_en: `Please ${fullname}, insert your new password.`,
    };
  },
  invalid_name_search: {
    Message_am: "አግባብ ያልሆነ ፍለጋ",
    Message_en: "Invalid search",
  },
  data_parsing_error: {
    Message_am: "የመረጃ/ዳታ ማግኘት ሂደት ላይ ስህተት አጋጥሟል።",
    Message_en: "Error parsing data.",
  },
  file_validation_error: {
    Message_am: "የገባው የፋይል ዓይነት አልተገኘም ወይም የቅርጸት ስህተት አለበት።",
    Message_en: "File is missing or invalid file type.",
  },
  allowed_file_type_error: (allowedMimeTypes, maxSizeMB) => {
    return {
      Message_am: `የተፈቀደው የፋይል ዓይነት እንደ ${allowedMimeTypes.join(
        ", ",
      )} እና የተፈቀደው ትልቁ የፋይል መጠን እንደ ${maxSizeMB}MB ነው።`,
      Message_en: `File type not allowed or file size exceeds limit. Allowed types are: ${allowedMimeTypes.join(
        ", ",
      )} and max size is ${maxSizeMB}MB.`,
    };
  },
  permissionforuser_not_found: (fullname) => {
    return {
      Message_am: `ለተጠቃሚው ${fullname} የተሰጡ ተጨማሪ ፍቃዶች በተጠቃሚ ፍቃድ ዝርዝር ውስጥ አልተገኙም።`,
      Message_en: `There is an unknown permission found in the list of new assigned permission for user ${fullname}.`,
    };
  },
  permission_ingroup_duplicate: (permissionName, groupName) => {
    return {
      Message_am: `ፍቃድ ${permissionName} በተጠቃሚው የቡድን ${groupName} ፍቃድ ዝርዝር ውስጥ ይገኛል ፤ እባክዎ ድግግሞሹን ያስወግዱ።`,
      Message_en: `The permission ${permissionName} already exists in the user group ${groupName}, the permission is already assigned for the user.`,
    };
  },
  list_ofUsers_notfound: {
    Message_am: "የተጠቃሚዎች ዝርዝር አልተገኙም።",
    Message_en: "List of users are not found.",
  },
  enter_email: {
    Message_am: "እባክዎ ኢሜልዎን ያስገቡ",
    Message_en: "Please enter your email",
  },
  system_emailsend_failed: {
    Message_am:
      "መተግበሪያው የይለፍ ቃል መቀየሪያ ኢሜይል መልዕክት መላክ አልቻለም ፤ እባክዎ ትንሽ ቆይተው እንደገና ይሞክሩ።",
    Message_en: `The system failed to send a reset password email; please try again later.`,
  },
  system_emailsend_success: {
    Message_am: "የይለፍ ቃል መቀየሪያ ኢሜይል በተሳካ ሁኔታ ተልኳል።",
    Message_en: "The password reset email is send successfully.",
  },
  audit_log_not_found: {
    Message_am: "የኦዲት መዝገቡ አልተገኘም።",
    Message_en: "The audit log is not found.",
  },
  audit_logs_not_found: {
    Message_am: "የኦዲት መዝገብ ዝርዝር አልተገኘም።",
    Message_en: "The list of audit logs is not found.",
  },
  category_name_required: {
    Message_am: "የፍቃድ ዝርዝር ምድብ ስም ያስፈልጋል።",
    Message_en: "The name of the permission category is required.",
  },
  category_name_duplicate: (name) => {
    return {
      Message_am: `የፍቃድ ዝርዝር ${name} ቀድሞም በዝርዝር ውስጥ ይገኛል። እባክዎ ሌላ ስም ይጠቀሙ።`,
      Message_en: `The permission category ${name} already exists. Please use an optional name.`,
    };
  },
  permission_category_created: (name) => {
    return {
      Message_am: `የፍቃድ ዝርዝር ${name} በተሳካ ሁኔታ ተፈጥሯል።`,
      Message_en: `The permission category ${name} is created sucessfully.`,
    };
  },
  category_list_notfound: {
    Message_am: "የፍቃድ መደብ ዝርዝሮች አልተገኙም።",
    Message_en: "The permission category lists are not found.",
  },
  category_singlelist_notfound: {
    Message_am: "የፍቃድ መደቡ አልተገኘም።",
    Message_en: "The permission category is not found.",
  },
  category_name_exists: (name) => {
    return {
      Message_am: `የፍቃድ መደብ (${name}) ከዚህ ቀደም ተመዝግቧል። እባክዎ በሌላ መደብ ስም ይሞክሩ።`,
      Message_en: `The permission category (${name}) already exists. Please again with another category name.`,
    };
  },
  category_updated_successfully: (name) => {
    return {
      Message_am: `የፍቃድ ዝርዝር ${name} በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `The permission category ${name} is update sucessfully.`,
    };
  },
  category_inactive: (name) => {
    return {
      Message_am: `ይህ የፍቃድ ዝርዝር ${name} አሁን ላይ እንቅስቃሴ-አልባ (inactive) ነው።`,
      Message_en: `The permission category ${name} is inactive, and cannot place any permission inside of it.`,
    };
  },
  permission_name_required: {
    Message_am: "የፍቃድ ስም ያስፈልጋል።",
    Message_en: "The name of the permission is required.",
  },
  permission_codename_required: {
    Message_am: "የፍቃድ ልዩ ስም ያስፈልጋል።",
    Message_en: "The code name of the permission is required.",
  },
  permission_category_required: {
    Message_am: "እባክዎ የፍቃድ መድብ ያስገቡ።",
    Message_en: "The permission category is required.",
  },
  permission_already_exists: (name) => {
    return {
      Message_am: `የቀረበው ፈቃድ ${name} አስቀድሞ አለ። እባክዎ አዲስ ለመፍጠር ሌላ ስም ይጠቀሙ።`,
      Message_en: `The permission ${name} already exists. Please use another name to create a new one.`,
    };
  },
  permission_codename_exists: (name) => {
    return {
      Message_am: `የቀረበው ፈቃድ ልዩ ስም ${name} አስቀድሞ አለ።`,
      Message_en: `The permission code name ${name} already exists.`,
    };
  },
  permission_created_successfully: (name) => {
    return {
      Message_am: `የቀረበው ፍቃድ ${name} በተሳካ ሁኔታ ተፈጥሯል።`,
      Message_en: `The permission ${name} is created successfully.`,
    };
  },
  permission_updated_successfully: (name) => {
    return {
      Message_am: `የቀረበው ፍቃድ ${name} በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `The permission ${name} is updated successfully.`,
    };
  },
  permission_list_notfound: {
    Message_am: "የፍቃድ ዝርዝሮች አልተገኙም።",
    Message_en: "The permission lists are not found.",
  },
  permission_singlelist_notfound: {
    Message_am: "የተፈለገው ፍቃዱ አልተገኘም።",
    Message_en: "The permission is not found.",
  },
  permission_toupdate_notfound: {
    Message_am: "እንዲዘምን የተፈለገው ፍቃድ አልተገኘም።",
    Message_en: "The permission to be updated is not found..",
  },
  group_name_required: {
    Message_am: "እባክዎ የቡድኑን ስም ያስገቡ።",
    Message_en: "The group name is required.",
  },
  group_name_exists: (name) => {
    return {
      Message_am: `የቡድኑ ስም ${name} አስቀድሞ አለ። እባክዎን ሌላ የቡድን ስም ያስገቡ።`,
      Message_en: `The group name ${name} already exists. Please you another group name.`,
    };
  },
  group_created_successfully: (name) => {
    return {
      Message_am: `ቡድን ${name} በተሳካ ሁኔታ ተፈጥሯል።`,
      Message_en: `Group ${name} created successfully.`,
    };
  },
  group_updated_successfully: (name) => {
    return {
      Message_am: `ቡድን ${name} በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `Group ${name} updated successfully.`,
    };
  },
  invalid_listor_prms: {
    Message_am: "አግባብ ያልሆነ የፍቃድ ዝርዝሮች አሉ።",
    Message_en: "There are invalid list of permissions.",
  },
  group_list_notfound: {
    Message_am: "የቡድን ዝርዝሮች አልተገኙም።",
    Message_en: "The group lists are not found.",
  },
  group_singlelist_notfound: {
    Message_am: "ቡድኑ አልተገኘም።",
    Message_en: "The group is not found.",
  },
  inactive_active_type: {
    Message_am: "እባክዎ ትክክለኛ የኩነት አይነት ያስገቡ።",
    Message_en: "Please enter a valid status type.",
  },
  delegation_failed: {
    Message_am: "ወደዚህ መለያ ለመግባት አክቲቭ የሆነ ውክልና የሎትም።",
    Message_en:
      "You do not have active delegation or account sharing to switch into this account.",
  },
  multiple_delegation_failed: {
    Message_am: "የተለያዩ ውክልናዎች ለዚህ ተጠቃሚ ስለተሰጡት እባክዎ አንዱን ውክልና ብቻ ይምረጡ።",
    Message_en:
      "Multiple active delegations found for this user. Please specify specific delegation.",
  },
  multiple_accound_sharing_failed: {
    Message_am: "የተለያዩ መለያዎች ለዚህ ተጠቃሚ ስለተጋሩ እባክዎ የትኛውን መለያ ብቻ ይምረጡ።",
    Message_en:
      "Multiple active account sharing records found. Please specify specific account.",
  },
  personal_delegation_notavailable: {
    Message_am: "ውክልና መስጠት የሚቻለው የስራ መደብን ብቻ ነው ፤ እባክዎ የስራ መደቦን ይወክሉ።",
    Message_en:
      "Only positions should be given as delegation not personal accounts.",
  },
  delegation_permissions_required: {
    Message_am: "ውክልና ለመስጠት እባክዎ የመለያ ፍቃድ ዝርዝር ለተወካይ ይሰጡ።",
    Message_en: "List of permissions are required for delegation purpose.",
  },
  overscope_permissions_found: {
    Message_am: "እባክዎ ውክልና ሲሰጡ በፍቃድ ዝርዝር ውስጥ ያሎትን ፍቃዶች ብቻ ይምረጡ።",
    Message_en:
      "There are some list of permissions that are not found inside the delegator's permission.",
  },
  delegation_position_notfound: {
    Message_am: "ለውክልና የቀረበው የስራ መደብ አልተገኘም።",
    Message_en: "The position to be delegated is not found.",
  },
  delegatee_notavailable: {
    Message_am: "እባክዎ የሚወከለውን አካል ይምረጡ።",
    Message_en: "The person to be delegated is required.",
  },
  invalid_delegations: {
    Message_am: "ሰራተኞች የራሳቸውን የስራ መደብ ላይ ብቻ ነው ውክልና መስጠት የሚችሉት።",
    Message_en: "A user can only delegate their own positions.",
  },
  cross_org_delegations: {
    Message_am: "ከተቋም ውጪ ላለ አካል ውክልና መስጠት/ማንሳት/ማጥፋት አይቻልም።",
    Message_en:
      "Delegations should be made/revoked/delete only within the same organization.",
  },
  positions_doesnot_exist: {
    Message_am: "የስራ መደቡ በተቋሙ ስር አልተገኘም ፤ እባከዎ ተቋሙ ውስጥ ካሉ የስራ መደቦች መካከል ይምረጡ።",
    Message_en: "The user position cannot be found inside an organization.",
  },
  userpositions_doesnot_exist: {
    Message_am: "ተጠቃሚው በዚህ የስራ መደቡ ስር አልተመደበም።",
    Message_en: "The user is not assigned under this user position.",
  },
  delegatee_notfound: {
    Message_am: "ለውክልና የተመረጠው መለያ አልተገኘም።",
    Message_en: "The user to be delegated is not found.",
  },
  delegation_ltr_required: {
    Message_am: "ውክልና ለመስጠት የውክልና ደብዳቤ ያስፈልጋል።",
    Message_en: "A delegation letter is required to delegate a person.",
  },
  inactive_delegatee: (name) => {
    return {
      Message_am: `ተወካይ ${name} በአሁኑ ሰዓት ኢን-አክቲቭ ነው ፤ በመሆኑም ውክልና መቀበል አይችሉም።`,
      Message_en: `The delegatee ${name} is currently inactive and cannot accept any delegations.`,
    };
  },
  self_delegate: {
    Message_am: "ተጠቃሚዎች በራሳቸው መለያ ራሳቸውን መወከል አይችሉም።",
    Message_en: "A user cannot delegate them selves.",
  },
  delegation_startend_required: {
    Message_am: "እባክዎ የውክልናውን መነሻ (ከ) ቀን ያስገቡ።",
    Message_en: "The start date for the delegation is required.",
  },
  cascaded_delegation: {
    Message_am: "ውክልና ተወክለው መወከል አይቻልም።",
    Message_en: "A user cannot delegate an already delegated account.",
  },
  circular_delegation: {
    Message_am: "ተጠቃሚዎች የተወከሉበትን መለያ መልሰው ለወካዩ መወከል አይችሉም።",
    Message_en: "A user cannot delegate back an already delegated account.",
  },
  delegation_created_successfully: {
    Message_am: "ውክልናው በተሳካ ሁኔታ ተፈጥሯል።",
    Message_en: "The delegation is created successfully.",
  },
  delegation_not_found: {
    Message_am: "ውክልናው አልተገኘም።",
    Message_en: "The delegation is not found.",
  },
  delegation_dcd_required: {
    Message_am: "የውክልና ጥያቄውን ለማጽደቅ ወይም ውድቅ ለማድረግ ውሳኔ ያስፈልጋል።",
    Message_en: `The decision to approve or reject the delegation request is required.`,
  },
  delegation_status_invalid: {
    Message_am: "በመጠባበቅ ላይ ላሉ ውክልናዎች ብቻ ለውሳኔ ይቀርባሉ።",
    Message_en: "Only pending delegations should be available for decision.",
  },
  delegation_rejection_exp: {
    Message_am: "እባክዎን የውክልና ውድቅ ማድረጊያ ምክንያት ያቅርቡ።",
    Message_en: "Please provide the delegation rejection reason.",
  },
  delegation_update_stat: (status) => ({
    Message_am: `ውክልናው ${
      status === "approved" ? "ተቀባይነት አግኝቷል" : "ውድቅ ተድርጓል"
    }።`,
    Message_en: `The delegation request is ${status} successfully.`,
  }),
  delegation_deleted_successfully: {
    Message_am: "ውክልናው ከሲስተም ተሰርዟል።",
    Message_en: "The delegation is deleted successfully.",
  },
  delegation_start_date_before_today: {
    Message_am: "የውክልና መነሻ ቀን ከዛሬ ቀን በፊት መሆን አይችልም።",
    Message_en: "The delegation start date cannot preceed the current date.",
  },
  delegation_noteffective: {
    Message_am: "ውክልናው ተሰጥቷል፣ ነገር ግን ውክልናው በዛሬው ቀን አልጀመረም።",
    Message_en:
      "Delegation is given but the delegation is not effective as of today.",
  },
  delegation_not_given: {
    Message_am: "ለዚህ ተጠቃሚ ውክልና አልተሰጠውም።",
    Message_en: "Delegation is not given to this user.",
  },
  accountSharing_not_given: {
    Message_am: "ለዚህ ተጠቃሚ መለያ ማጋራት መብት አልተሰጠውም።",
    Message_en:
      "Account switching is not permitted because no account sharing has been assigned to this user.",
  },
  accountSharing_noteffective: {
    Message_am: "መለያ ለማጋራት ፍቃድ ተሰጥቷል፣ ነገር ግን የማጋሪያ ፍቃዱ በዛሬው ቀን አልጀመረም።",
    Message_en:
      "Account sharing is given but the sharing is not effective as of today.",
  },
  revoke_ltr_req: {
    Message_am: "ውክልናውን ለማንሳት የውክልና ማንሻ ደብዳቤ ያያይዙ።",
    Message_en:
      "To revoke the delegation, please attach a delegation revocation letter.",
  },
  dlg_revoked_successfully: {
    Message_am: "ውክልናው በተሳካ ሁኔታ ተነስቷል።",
    Message_en: "Delegation is revoked successfully.",
  },
  delegator_locked_by_delegation: {
    Message_am: "መለያዎን በውክልና ስለሰጡ ፤ ውክልናው እስኪነሳ ድረስ አሁን ዉስን ፍቃድ ብቻ ነው ያሎት።",
    Message_en:
      "Since you have delegated your account, until the delegation is revoked you only have limited rights on your account.",
  },
  only_active_dlgs: {
    Message_am: "በስራ ላይ ያሉ ውክልናዎች ብቻ ናቸው መነሳት የሚችሉት።",
    Message_en: "Only active delegations can be revoked.",
  },
  shared_personnel_req: {
    Message_am: "እባክዎን መለያዎን የሚያጋሩትን ተጠቃሚ ያስገቡ።",
    Message_en: "The person to share account with needs to be provided.",
  },
  shared_startend_required: {
    Message_am: "እባክዎ መለያ የማጋሪያ መነሻ (ከ) ቀን ያስገቡ።",
    Message_en: "The start date for the account sharing is required.",
  },
  shared_permissions_required: {
    Message_am: "መለያ ማጋራት ለመስጠት እባክዎ የመለያ ፍቃድ ዝርዝር ይሰጡ።",
    Message_en: "List of permissions are required for account sharing purpose.",
  },
  shared_user_required: {
    Message_am: "እባክዎን መለያዎን የሚያጋሩትን ተጠቃሚ ያስገቡ።",
    Message_en: "The user to share the account with is required.",
  },
  inactive_shared_personnel: (name) => {
    return {
      Message_am: `መለያዎን የሚያጋሩት ተጠቃሚ ${name} በአሁኑ ሰዓት ኢን-አክቲቭ ነው ፤ በመሆኑም መለያ መጋራት አይችሉም።`,
      Message_en: `The account sharing personnel ${name} is currently inactive and cannot accept any delegations.`,
    };
  },
  cross_org_accShare: {
    Message_am: "የመለያ መጋራት በተለያዩ ተቋማት ባሉ ተጠቃሚዎች መካከል መደረግ አይቻልም።",
    Message_en:
      "Account sharing cannot be done within different organizations.",
  },
  account_sharing_start_date_before_today: {
    Message_am: "የመለያ ማጋራት መነሻ ቀን ከዛሬ ቀን በፊት መሆን አይችልም።",
    Message_en:
      "The account sharing start date cannot preceed the current date.",
  },
  overscope_share_permissions_found: {
    Message_am: "እባክዎ መለያ ሲያጋሩ ሲሰጡ በፍቃድ ዝርዝር ውስጥ ያሎትን ፍቃዶች ብቻ ይምረጡ።",
    Message_en:
      "There are some list of permissions that are not found inside the account sharing's permission.",
  },
  account_sharing_created_successfully: {
    Message_am: "የመለያ መጋሪያ በተሳካ ሁኔታ ተፈጥሯል።",
    Message_en: "The account sharing is created successfully.",
  },
  account_sharing_notfound: {
    Message_am: "የመለያ ማጋራት ዝርዝር አልተገኘም።",
    Message_en: "Lists of account sharing are not found.",
  },
  account_sharing_detail_notfound: {
    Message_am: "የመለያ ማጋራቱ አልተገኘም።",
    Message_en: "Account sharing is not found.",
  },
  account_sharing_dcd_required: {
    Message_am: "የመለያ ማጋራት ጥያቄውን ለማጽደቅ ወይም ውድቅ ለማድረግ ውሳኔ ያስፈልጋል።",
    Message_en: `The decision to approve or reject the account sharing request is required.`,
  },
  account_sharing_rejection_exp: {
    Message_am: "እባክዎን የመለያ ማጋራቱን ውድቅ ማድረጊያ ምክንያት ያቅርቡ።",
    Message_en: "Please provide the account sharing rejection reason.",
  },
  account_sharing_update_stat: (status) => ({
    Message_am: `መለያ ማጋራቱ ${
      status === "approved" ? "ተቀባይነት አግኝቷል" : "ውድቅ ተድርጓል"
    }።`,
    Message_en: `The account sharing request is ${status} successfully.`,
  }),
  account_sharing_deleted_successfully: {
    Message_am: "መለያ ማጋራት ጥያቄው ከሲስተም ተሰርዟል።",
    Message_en: "The account sharing is deleted successfully.",
  },
  acc_sharing_revoked_successfully: {
    Message_am: "መለያ ማጋራቱ በተሳካ ሁኔታ ተነስቷል።",
    Message_en: "The account sharing is revoked successfully.",
  },
  invalid_sensitive_perms: {
    Message_am: "እባክዎ ትክክለኛውን የፍቃድ ኩነት ('yes', 'no') አይነት ይምረጡ።",
    Message_en:
      "Please choose a valid permission sensitivity status (select only yes or no).",
  },
  delegatee_perms_required: {
    Message_am: "ውክልና የተሰጠው አካል ውክልናውን ለመቀበል የሚያስፈልጉ ፍቃዶች የሉትም።",
    Message_en:
      "The delegated person cannot receive this delegation since the user lacks some of the permissions required to be delegated.",
  },
  account_sharing_perms_required: {
    Message_am: "መለያ መጋራት የተሰጠው አካል የመለያ ማጋራት ጥያቄውን ለመቀበል የሚያስፈልጉ ፍቃዶች የሉትም።",
    Message_en:
      "The person to be shared the account with cannot receive this account sharing request since the user lacks some of the permissions required to receive an account sharing request.",
  },
  self_share_account_not_allowed: {
    Message_am: "ተጠቃሚዎች መለያቸውን ለራሳቸው ማጋራት አይችሉም።",
    Message_en: "A user cannot share account with themselves.",
  },
  server_error: {
    Message_am: "የሲስተም ችግር ተፈጥሯል እባክዎ እንደገና ይሞክሩ።",
    Message_en: "Something went wrong please try again.",
  },
  system_failed_to_accept_request: {
    Message_am: "ሲስተሙ ይህንን ሪክዌስት/ጥያቄ መቀበል አልቻለም ፤ እባክዎ እንደገና ይሞክሩ።",
    Message_en: "System failed to accept this request.",
  },

  // Dec 8, 2023 additions
  rl_structure_notfound: {
    Message_am: "የስራ መዋቅሩ አልተገኘም።",
    Message_en: "The structure is not found.",
  },
  rl_structure_org_notfound: {
    Message_am: "የስራ መዋቅሩ በየትኛውም ተቋም ስር አልተመዘገበም።",
    Message_en: "The structure is not registered under an organization.",
  },
  rl_structure_actinactive: {
    Message_am: "ይህ የስራ መዋቅር አሁን ላይ እንቅስቃሴ-አልባ (inactive) ነው።",
    Message_en: "The structure is currently inactive.",
  },
  rl_structuser_org_mismatch: {
    Message_en: "User does not belong to the structure's organization.",
    Message_am: "ተጠቃሚው የስራ መዋቅሩ ተቋም አባል አይደለም።",
  },
  rl_position_required: {
    Message_am: "እባክዎ የተጠቃሚው ማዕረግ/ርዕስ ያስገቡ።",
    Message_en: "The user's position is required.",
  },
  rl_position_alllang_required: {
    Message_am: "እባክዎ የተጠቃሚው ማዕረግ/ርዕስ በሁሉም ቋንቋዎች ያስገቡ።",
    Message_en: "The user's position is required in all languages.",
  },
  rl_position_lines_required: {
    Message_am: "እባክዎ የተጠቃሚው ማዕረግ/ርዕስ በስንት መስመር መዘርዘር እንዳለበት ያስገቡ።",
    Message_en:
      "Please specify in how many lines the user's position should be written.",
  },
  rl_position_startDate_required: {
    Message_am: "እባክዎ ተጠቃሚው የስራ መደቡ ላይ ስራ የሚጀምርበትን ቀን ያስገቡ።",
    Message_en: "Please provide the start date for the user's position.",
  },
  rl_position_startDate_invalid: {
    Message_am: "እባክዎ ትክክለኛ የመነሻ ቀን ቅርጸት ያስገቡ።",
    Message_en: "Please provide a valid format for the start date.",
  },
  rl_position_created_successfully: {
    Message_am: "ተጠቃሚው በተሳካ ሁኔታ የስራ መደቡ ላይ ተመድቧል።",
    Message_en: "The user's position is created successfully.",
  },
  rl_position_updated_successfully: {
    Message_am: "የተጠቃሚው የስራ መደቡ በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "The user's position is updated successfully.",
  },
  rl_position_not_found: {
    Message_am: "የተጠቃሚው የስራ መደብ አልተገኘም።",
    Message_en: "The user's position is not found.",
  },
  rl_no_update: {
    Message_am: "ምንም የዘመኑ መስኮች የሉም።",
    Message_en: "There's no updated field.",
  },
  rl_no_upd_structure: {
    Message_am:
      "መዋቅሩን ማዘመን አይቻልም፡ በዚህ የሥራ መደብ ላይ በስራ ላይ ያለ ውክልና ወይም መለያ ማጋራት ስላለ መዋቅሩን ማዘመን አይቻልም።",
    Message_en:
      "Cannot update structure when the structure is under active delegations or account sharings to this position.",
  },
  rl_no_org_exchange: {
    Message_am: "የተጠቃሚ የሥራ መደብ ተቋም የማይለወጥ ነው፤ ስለሆነም መዋቅሩ ወደ ሌላ ተቋም መለወጥ አይቻልም።",
    Message_en:
      "Cannot change structure to one in a different organization; organization is immutable for a user position.",
  },
  rl_no_structupd_usrpos: {
    Message_am: "መዋቅሩን ማዘመን አይቻልም፤ አዲሱ መዋቅር በስሩ የተመደበ ተጠቃሚ አለው።",
    Message_en:
      "Cannot update structure: the target (new) structure already has active user positions.",
  },
  rl_position_relieved: {
    Message_am: "ተጠቃሚው በተሳካ ሁኔታ ከስራ መደባቸው ተነስተዋል።",
    Message_en: "The user is relieved of their position successfully.",
  },
  rl_recordoffice_org_notfound: {
    Message_am: "እባክዎ መዝገብ ቤቱ ያለበትን ትክክለኛ ተቋም ያስገቡ።",
    Message_en: "The organization to assign the record office is not found.",
  },
  rl_recordoffice_name_dup: {
    Message_am: "በዚህ ተቋም ስር በተመመሳይ ስም ሌላ መዝገብ ቤት አለ። እባክዎ የተለየ ስም መጠቀም ይሞክሩ።",
    Message_en:
      "The record office name exists in this organization. Please try using another name.",
  },
  rl_stamp_upload_failed: (index, msg, stampSize) => {
    return {
      Message_en: `Record office stamp upload failed, this issue occurred on stamp number ${
        index + 1
      }: ${msg}`,
      Message_am: `የመዝገብ ቤት ፋይል ማህተም ወደ ሲስተም ማስገባት ላይ ችግር አልጋጥሟል፤ ችግሩ በ ${
        index + 1
      } ኛው ማህተም ላይ የተፈጠረ ነው። ልክ ያልሆነ የማህተም ምስል ቅርጸት እባክዎ እንደገና ይሞክሩ። መተግበሪያው '.png' ብቻ ይቀበላል። መተግበሪያው ከ ${stampSize} የሚበልጡ ምስሎችን አይቀበልም።`,
    };
  },
  rl_recordoffice_struct_notfound: {
    Message_am: "ከዚህ መዝገብ ቤት ጋር መገናኘት የሚፈቀድላቸው የስራ ክፍሎች አልተገኙም።",
    Message_en:
      "The structure to communicate with this record office is not found.",
  },
  rl_recordoffice_org_mismatch: (engName, amName) => {
    return {
      Message_en: `The structure ${engName} must belong to the same organization as the record office.`,
      Message_am: `${amName} የሚባለው የስራ ክፍል ከመዝገብ ቤቱ ጋር በተመሳሳይ ተቋም አይገኝም።`,
    };
  },
  rl_recordoffice_struct_inactive: (engName, amName) => {
    return {
      Message_en: `Structure ${engName} must be active.`,
      Message_am: `${amName} የሚባለው የስራ ክፍል አሁን ላይ እንቅስቃሴ አልባ ነው።`,
    };
  },
  rl_recordoffice_created_successfully: (engName, amName) => {
    return {
      Message_am: `"${amName}" የሚባለው መዝገብ ቤት በተሳካ ሁኔታ ተመዝግቧል።`,
      Message_en: `Record office "${engName}" is created successfully.`,
    };
  },
  rl_recordoffice_status_invalid: {
    Message_am: "ሁኔታው 'በስራ ላይ' ወይንም 'ከስራ ውጪ' መሆን አለበት።",
    Message_en: "Status must be 'active' or 'inactive'.",
  },
  rl_recordoffice_invalidstamp_removal: {
    Message_am: "እባክዎን እንዲወገዱ የሚፈለጉትን ማህተቦች በትክክለኛ ቅጽ ያቅርቡ።",
    Message_en: "Please provide the stamps to be removed in a valid form.",
  },
  rl_recordoffice_updated_successfully: {
    Message_am: "መዝገብ ቤቱ በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "Record office is updated successfully.",
  },
  up_expired_position: {
    Message_am: "የስራ መደቡ ጊዜው ስላለፈበት ማዘመን ክልክል ነው።",
    Message_en:
      "The user position is currently expired and should not be updated.",
  },
  cms_faq_ids_array_required: {
    Message_am: "እባክዎ መሰረዝ ያለባቸውን በተደጋጋሚ የሚጠየቁ ጥያቄዎችን ዝርዝር ያቅርቡ።",
    Message_en: "Please provide the list of FAQ's to be deleted.",
  },
  cms_hero_file_not_found: {
    Message_en: "Unable to find the updated file.",
    Message_am: "የተዘመነውን ፋይል ማግኘት አልተቻለም።",
  },
  letter_header_footer_watermark_required: {
    Message_en:
      "The field indicating whether a watermark is required must be either 'yes' or 'no'.",
    Message_am:
      "የመለያ ምልክቱ ያስፈልጋል (አዎ) ወይም አያስፈልግም (አይ) ለሚለው ጥያቄ እባክዎን መልስ ይስጡ።",
  },
  notification_not_found: {
    Message_am: "የማስታወሻ መልዕክቱ አልተገኘም።",
    Message_en: "Notification is not found.",
  },
  notification_read_successfully: {
    Message_am: "የማስታወሻ መልዕክቱ በተሳካ ሁኔታ ተነቧል።",
    Message_en: "Notification is successfully read.",
  },
  invalid_input_main: {
    Message_am: "አግባብ ያልሆነ ግብዓት።",
    Message_en: "Invalid input.",
  },
  incoming_record_office_required: {
    Message_am: "እባክዎ ደብዳቤው ገቢ የሚደረግበትን መዝገብ ቤት ያስገቡ።",
    Message_en: "Please provide the record office to register the letter.",
  },
  incoming_receivedfrom_required: {
    Message_en:
      "Please provide the name of the organization or person who submitted this letter.",
    Message_am: "እባክዎ ደብዳቤውን ገቢ ያደረገውን ተቋም/ግለሰብ ስም ያስገቡ።",
  },
  incoming_subject_required: {
    Message_en: "Please provide the subject of the letter.",
    Message_am: "እባክዎ የደብዳቤውን ርዕሰ ጉዳይ ያስገቡ።",
  },
  incoming_nimera_required: {
    Message_en: "Please provide the nimera (reference number) of the letter.",
    Message_am: "እባክዎን የደብዳቤውን (የመጣበትን ቁጥር) ንምራ ያስገቡ።",
  },
  incoming_sentdate_required: {
    Message_en: "Please provide the date that the letter was sent",
    Message_am: "እባክዎ ደብዳቤው የተላከበትን ቀን ያስገቡ።",
  },
  incoming_receiveddate_required: {
    Message_en: "Please provide the date that the letter was received",
    Message_am: "እባክዎ ደብዳቤው የደረሰበትን ቀን ያስገቡ።",
  },
  incoming_date_mismatch: {
    Message_en:
      "A letter cannot be received before it sent. Please check the dates provided (sent & received dates).",
    Message_am:
      "ደብዳቤ ከመላኩ በፊት መድረስ ሰለማይችል ፤ እባክዎ ያቀረቧቸውን ቅናት ይመልከቱ (የተላከበትን ቀን እና የገባበትን (የደረሰበትን) ቀን ደግመው ይመልከቱ)።",
  },
  incoming_numOfAttachment_invalid: {
    Message_en: "The number of attachment should only be a number.",
    Message_am: "የአባሪዎች ብዛት ቁጥር ብቻ መሆን አለበት።",
  },
  incoming_numOfAttachment_lessthanzero: {
    Message_en: "The number of attachments cannot be less than zero.",
    Message_am: "የአባሪዎች ብዛት ከዜሮ ያነሰ መሆን አይችልም።",
  },
  incoming_main_letter_attachment: {
    Message_am: "እባክዎ ገቢ ደብዳቤውን ለመመዝገብ ስካን አድርገው ደብዳቤውን ያስገቡ።",
    Message_en:
      "The letter should be attached to register the incoming letter.",
  },
  incoming_main_letter_num: {
    Message_am: "እባክዎ ምንም አይነት ደብዳቤ ከመመዝገብዎ በፊት ፤ የደብዳቤ ቅንብር (setting) ያስተካክሉ።",
    Message_en:
      "Please check your incoming letter configuration before registering any letter.",
  },
  incoming_main_letter_failed: {
    Message_am: "መተግበሪያው ይህንን ገቢ ደብዳቤ መመዝገብ አልቻለም። እባክዎ ቆይተው እንደገና ይሞክሩ።",
    Message_en:
      "The system has failed to register this incoming letter. Please try again later.",
  },
  incoming_letter_created: {
    Message_am: "ገቢ ደብዳቤው በተሳካ ሁኔታ ተመዝግቧል።",
    Message_en: "The incoming letter is registered successfully.",
  },
  incoming_letter_org_missing: {
    Message_am: "እባክዎ ደብዳቤው የሚላክበትን ድርጅት ያስገቡ።",
    Message_en:
      "Please specify the organization to which the letter is being sent.",
  },
  incoming_letter_recordoff_inactive: {
    Message_am:
      "የተመረጠው መዝገብ ቤት አሁን አገልግሎት እየሰጠ አይገኝም። እባክዎ ሌላ መዝገብ ቤት መርጠው ደብዳቤውን ይመዝግቡ።",
    Message_en:
      "The selected record office is currently inactive. Please select another record office to register this incoming letter.",
  },
  incoming_letter_not_found: {
    Message_am: "ገቢ ደብዳቤው አልተገኘም።",
    Message_en: "The incoming letter is not found.",
  },
  incoming_letter_not_received: {
    Message_am:
      "ደብዳቤው ገና ገቢ አልሆነም፤ ማስተላለፍ (Forward) የሚቻለው መቀበሉ ሲረጋገጥ (Confirm ሲደረግ) ብቻ ነው።",
    Message_en:
      "The letter has not yet been received, and it may only be forwarded once receipt has been confirmed.",
  },
  incoming_orguser_letter_not_found: {
    Message_am: "ደብዳቤው አልተገኘም።",
    Message_en: "The letter is not found.",
  },
  incoming_rejection_reason_required: {
    Message_am: "ገቢው ደብዳቤ ተመላሽ የተደረገበትን ምክንያት ይግለጹ።",
    Message_en: "Please provide the reason to reject the incoming letter.",
  },
  incoming_letter_rejected: {
    Message_am: "ገቢ ደብዳቤው ተመላሽ ተደርጓል።",
    Message_en: "The incoming letter is rejected successfully.",
  },
  incoming_letter_deadline_measurement: {
    Message_am:
      "ለገቢ ደብዳቤው የተመረጠው የምላሽ መስጫ የጊዜ ገደብ (Deadline) ልክ አይደለም፤ እባክዎ ትክክለኛ አማራጭ ይምረጡ።",
    Message_en:
      "The selected response deadline for the incoming letter is invalid. Please choose a valid option.",
  },
  incoming_letter_deadline_value: {
    Message_am: "የጊዜ ገደቡ በግልጽ መገለጽ ያለበት ሲሆን፣ መጠኑም ከዜሮ በላይ መሆን ይኖርበታል።",
    Message_en:
      "A deadline value must be provided and must be greater than zero.",
  },
  incoming_structure_invalid: {
    Message_am: "የደብዳቤው ተቀባይ መገለጽ አለበት።",
    Message_en: "The recipient of this letter must be specified.",
  },
  incoming_letter_registered: {
    Message_am: "ገቢ ደብዳቤው በተሳካ ሁኔታ ተመዝግቧል።",
    Message_en: "The incoming letter is registered successfully.",
  },
  incoming_letter_structureorg_conflict: {
    Message_am: "የተቀባዩ ተቋም ከላኪው ተቋም ጋር የማይጣጣም በመሆኑ፣ ሂደቱን ማስቀጠል አይቻልም።",
    Message_en:
      "The recipient's organization does not match the sender’s organization.",
  },
  incoming_letter_structure_notallowed: (name) => {
    return {
      Message_am: `ደብዳቤውን ለተመረጠው መዋቅር (${name?.am}) ለማስተላለፍ የሚያስችል ፈቃድ የለዎትም።`,
      Message_en: `You are not authorized to forward the letter to the selected structure ${name?.en?.toLocaleUpperCase()}.`,
    };
  },
  incoming_letter_userposition_notallowed: (name) => {
    return {
      Message_am: `ለመዋቅሩ ${name?.am} የተመደበ ተጠቃሚ ባለመኖሩ፣ ወደዚህ መዋቅር ደብዳቤ ማስተላለፍ አይፈቀድም።`,
      Message_en: `The structure ${name?.en?.toLocaleUpperCase()} has no assigned user; therefore, forwarding a letter to this structure is not permitted.`,
    };
  },
  incoming_letter_forwardresponse_invalid: {
    Message_am:
      "ደብዳቤው ምላሽ የሚያስፈልገው መሆኑን ያመልክቱ፤ 'አዎ' (Yes) ወይም 'አይደለም' (No) የሚል ትክክለኛ ምላሽ ብቻ ያስገቡ።",
    Message_en:
      "Please provide a valid response indicating whether this letter requires a response. Only answer 'yes' or 'no.'",
  },
  incoming_letter_paraph_notfound: {
    Message_am: "የቀረበው የተጠቃሚ ፓራፍ (የመመሪያ ማስታወሻ) ሊገኝ አልቻለም።",
    Message_en: "The provided user paraph could not be found.",
  },
  incoming_letter_forwardcc_invalid: {
    Message_am:
      "እባክዎ ተቀባዩ በግልባጭ (CC) መሆኑ ወይም አለመሆኑን ይገለጹ፤ የሚመረጠውም 'አዎ' ወይም 'አይደለም' ከሚሉ ትክክለኛ አማራጮች ብቻ መሆን አለበት።",
    Message_en:
      "Please indicate whether the recipient is CC'd. Select only a valid option: 'yes' or 'no'.",
  },
  incoming_letter_forwardparaph_invalid: {
    Message_am: "ደብዳቤውን ለማስተላለፍ ትክክለኛ ፓራፍ (የመመሪያ ማስታወሻ) መስጠት ያስፈልጋል።",
    Message_en: "Please provide a valid paraph to forward the letter.",
  },
  incoming_letter_forwarded_success: (structName, structPerson) => {
    return {
      Message_am: `ገቢ ደብዳቤው ወደ ${structName?.am} - ${structPerson} በስኬት ተላልፏል።`,
      Message_en: `The incoming letter has been successfully forwarded to ${structName?.en} - ${structPerson}.`,
    };
  },
  incoming_letter_already_forwarded_to_user: {
    Message_am: "ይህ ደብዳቤ ቀድሞ ለተመረጠው ተጠቃሚ ተላልፏል።",
    Message_en: "This letter has already been forwarded to the selected user.",
  },
  incoming_letter_forward_notification: (ccStatus, letterNum, senderPerson) => {
    return {
      Message_am:
        ccStatus === "no"
          ? `የደብዳቤ ቁጥር ${letterNum} የሆነ ገቢ ደብዳቤ ከ ${senderPerson} ተመርቶልዎታል።`
          : `የደብዳቤ ቁጥር ${letterNum} የሆነ ገቢ ደብዳቤ ከ ${senderPerson} ግልባጭ ተደርጎሎታል።`,
      Message_en:
        ccStatus === "no"
          ? `An incoming letter with letter number ${letterNum} has been forwarded to you by ${senderPerson}.`
          : `An incoming letter with letter number ${letterNum} has been CC'd to you by ${senderPerson}.`,
    };
  },

  incoming_letter_unforwarded_success: {
    Message_am: "የተመራው ገቢ ደብዳቤ በተሳካ ሁኔታ ተመልሷል።",
    Message_en: "The incoming letter has been successfully unforwarded.",
  },
  incoming_letter_cannot_unforward_seen: {
    Message_am:
      "ተቀባዩ ደብዳቤውን ስለተመለከቱት፣ የተመራውን ደብዳቤ ምራት (Referral) ማንሳት/መመለስ አይቻልም።",
    Message_en:
      "This forwarded letter cannot be unforwarded because the recipient has already seen it.",
  },
  forward_record_not_found: {
    Message_am: "የደብዳቤው የተመራበት መንገድ ዝርዝር መዝገብ ሊገኝ አልቻለም።",
    Message_en: "The forwarding record was not found.",
  },
  incoming_letter_resp_deadline_created_successfully: (letterNum) => {
    return {
      Message_am: `የገቢ ደብዳቤ ቁጥር ${letterNum} የምላሽ መስጫ የጊዜ ገደብ (Deadline) በተሳካ ሁኔታ ተቀምጧል።`,
      Message_en: `The response deadline for the incoming letter with letter number ${letterNum} has been set successfully.`,
    };
  },
  incoming_letter_resp_deadline_exists: {
    Message_am: `የገቢ ደብዳቤው የምላሽ መስጫ የጊዜ ገደብ አስቀድሞ ተቀምጦለታል። ተጨማሪ የጊዜ ገደብ መፍጠር የማይፈቀድ በመሆኑ፣ ለውጥ ካስፈለገ እባክዎ ያለውን የጊዜ ገደብ ያሻሽሉ።`,
    Message_en: `The incoming letter already has a response deadline set. Creating an additional deadline is not permitted; please update the existing deadline if changes are required.`,
  },
  incoming_letter_resp_deadline_updated_successfully: (letterNum) => {
    return {
      Message_am: `የገቢ ደብዳቤ ቁጥር ${letterNum} የምላሽ መስጫ የጊዜ ገደብ (Deadline) በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `The response deadline for the incoming letter with letter number ${letterNum} has been updated successfully.`,
    };
  },
  incoming_letter_resp_deadline_notfound: {
    Message_am: "ለገቢ ደብዳቤው የተቀመጠ የምላሽ መስጫ የጊዜ ገደብ (Deadline) አልተገኘም።",
    Message_en:
      "The response deadline for the incoming letter could not be found.",
  },
  incoming_letter_notforwarded: {
    Message_am: "ይህ ገቢ ደብዳቤ ወደ እርስዎ አልተመራልዎትም።",
    Message_en: "This incoming letter has not been forwarded to you.",
  },
  incoming_letter_resp_deadline_revoked_successfully: (letterNum) => {
    return {
      Message_am: `የገቢ ደብዳቤ ቁጥር ${letterNum} የምላሽ መስጫ የጊዜ ገደብ (Deadline) በተሳካ ሁኔታ ተሰርዟል።`,
      Message_en: `The response deadline for the incoming letter with letter number ${letterNum} has been revoked successfully.`,
    };
  },
  incoming_letter_deadline_revoke_reason_required: {
    Message_am: "የጊዜ ገደቡን ለማስወገድ ምክንያት ያስገቡ።",
    Message_en: "Please provide the reason for revoking the deadline.",
  },
  incoming_letter_signature_notfound: {
    Message_am: "የተጠቃሚው ፊርማ አልተገኘም። እባክዎ ማንኛውንም ደብዳቤ ከማስተላለፎ በፊት ፊርማዎን ያስገቡ።",
    Message_en:
      "The user's signature could not be found. Please upload your signature before forwarding any letter.",
  },
  incoming_letter_status_notallowedtoupdate: {
    Message_am:
      "ገቢ ደብዳቤው አልተቀበሉትም (ገቢ አልሆነም)፣ ተመርቷል (Forwarded) ወይም ውድቅ ተደርጓል (Rejected)፤ ስለዚህ ማሻሻል (ማዘመን) አይቻልም።",
    Message_en:
      "The incoming letter is either not received, forwarded, or rejected. As a result, it cannot be updated.",
  },
  incoming_letter_senderType_notallowedtoupdate: {
    Message_am: "ገቢ ደብዳቤው ከሌላ ተቋም የተላከ በመሆኑ፣ ደብዳቤው ላይ ማሻሻያ ማድረግ አይቻልም።",
    Message_en:
      "The letter is sent from another organization and cannot be updated.",
  },
  incoming_letter_updated_success: {
    Message_am: "ገቢ ደብዳቤው በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "The incoming letter is updated successfully.",
  },
  incoming_letter_alreadysubmitted_notallowedtoupdate: {
    Message_am: "ገቢ ደብዳቤው ገቢ ተደርጓል፤ ስለዚህ ማሻሻያ ማድረግ አይቻልም።",
    Message_en:
      "The incoming letter has already been submitted; therefore, it cannot be updated.",
  },
  incoming_letterheadfooter: {
    Message_am:
      "የተመራበትን ወይም የተመለሰበትን መንገድ ለማተም እባክዎ በቅድሚያ ቅርጸት (Default Header & Footer) በሲስተም ይመዝግቡ።",
    Message_en:
      "To print any forward/reply path please register a default header and footer format on the system.",
  },
  reply_not_forwarded_to_structure: {
    Message_am:
      "ይህ ደብዳቤ ወደ እርስዎ መዋቅር አልተመራም፤ ስለዚህ ምላሽ መስጠት (Reply ማድረግ) አይችሉም።",
    Message_en:
      "This letter was not forwarded to your current structure; replying is not allowed.",
  },
  reply_target_not_receiver: {
    Message_am:
      "ምላሽ መስጠት የሚቻለው ደብዳቤው ለደረሳቸው (ለተመራላቸው) መዋቅሮች ብቻ ነው። የመረጡት ተቀባይ መዋቅር ይህ ደብዳቤ አልደረሳቸውም።",
    Message_en:
      "Replies can only be sent to structures that received the letter. The selected target did not receive this letter.",
  },
  reply_text_or_attachment_required: {
    Message_am: "እባክዎ ለዚህ ደብዳቤ የውስጥ ምላሽ ለመስጠት የምላሽ ጽሁፍ ወይም ቢያንስ አንድ አባሪ ያቅርቡ።",
    Message_en:
      "Please provide either a reply text or at least one attachment.",
  },
  reply_invalid_target: {
    Message_am: "እባክዎ ይህንን ምላሽ ለመቀበል የሚሆን ትክክለኛ ተቀባይ ይምረጡ።",
    Message_en: "Please provide a valid receiver for receiving this reply.",
  },
  reply_notassigned: {
    Message_am: "ለመረጡት መዋቅር በአሁኑ ወቅት የተመደበ ሰራተኛ የለም።",
    Message_en:
      "No personnel are currently assigned to the selected structure.",
  },
  reply_structure_inactive: (structName) => {
    return {
      Message_am: `${structName?.am} የተሰኘው መዋቅር በአሁኑ ወቅት ንቁ (በስራ ላይ አይደለም) (Active) አይደለም።`,
      Message_en: `The structure ${structName?.en} is currently inactive.`,
    };
  },
  reply_created: (letterNum) => {
    return {
      Message_am: `ለገቢ ደብዳቤ ቁጥር ${letterNum} የውስጥ ምላሽ በስኬት ተሰጥቷል።`,
      Message_en: `The reply for the incoming letter with letter number ${letterNum} is given successfully.`,
    };
  },
  reply_updated: (letterNum) => {
    return {
      Message_am: `ለገቢ ደብዳቤ ቁጥር ${letterNum} የውስጥ ምላሽ በተሳካ ሁኔታ ዘምኗል።`,
      Message_en: `The reply for the incoming letter with letter number ${letterNum} is updated successfully.`,
    };
  },
  reply_seen_notallowedtoupdate_local: {
    Message_am: "ተቀባዩ ምላሹን ስለተመለከቱት፣ በምላሹ ላይ ማሻሻያ ማድረግ አይቻልም።",
    Message_en:
      "This reply has already been seen by the receiver and cannot be updated.",
  },
  reply_not_found_local: {
    Message_am: "የሚሻሻለው ምላሽ (Reply) አልተገኘም።",
    Message_en: "The reply to be updated is not found.",
  },
  reply_self_not_allowed: {
    Message_am: "እራስዎን የምላሽ ተቀባይ አድርገው መመደብ አይችሉም።",
    Message_en:
      "You are not permitted to assign yourself as the response recipient.",
  },
  reply_deleted: (letterNum) => {
    return {
      Message_am: `ለገቢ ደብዳቤ ቁጥር ${letterNum} የውስጥ ምላሽ በተሳካ ሁኔታ ተሰርዟል።`,
      Message_en: `The reply for the incoming letter with letter number ${letterNum} is deleted successfully.`,
    };
  },
  reply_seen_notallowedtodelete_local: {
    Message_am: "ተቀባዩ ምላሹን ስለተመለከቱት፣ በምላሹን ማጥፋት አይቻልም።",
    Message_en:
      "This reply has already been seen by the receiver and cannot be deleted.",
  },
  incoming_letter_reply_notification: (letterNum, senderPerson) => {
    return {
      Message_am: `ለገቢ ደብዳቤ ቁጥር ${letterNum} ከ ${senderPerson} የውስጥ ምላሽ ተሰቶታል።`,
      Message_en: `You have received a reply on the incoming letter with letter number ${letterNum} from ${senderPerson}.`,
    };
  },

  setting_organization_not_found: {
    Message_am: "ተቋሙ አልተገኘም።",
    Message_en: "The organization is not found.",
  },
  setting_already_exists: {
    Message_am: "ተቋሙ አስቀድሞ የቅንብር (setting) ውቅር አለው።",
    Message_en:
      "The organization already have an existing setting configuration.",
  },
  setting_fayda_invalid: {
    Message_am:
      "እባክዎ ደንበኞች አገልግሎት ማግኘት የሚችሉት ሙሉ በሙሉ በፋይዳ (Fayda) ብቻ እንደሆነ እና እንዳልሆነ ይገልጹ። መልስዎን ብቻ ‘አዎ’ ወይም ‘አይ’ በማለት ይስጡ።",
    Message_en:
      "Please provide a response regarding whether customers are served exclusively using Fayda. Only answer by saying 'yes' or 'no.'",
  },
  setting_default_year_invalid: {
    Message_am: "እባክዎ የተቋሙ ቀን አቆጣጠር በኢትዮጲያ ወይም በግሪጎሪያ ካላንደር መሆኑን ያመልክቱ።",
    Message_en: "Please provide the default calendar year of the organization.",
  },
  setting_titer_color_invalid: {
    Message_am: "እባክዎ የቲተሩን ቀለም ያስገቡ።",
    Message_en: "Please provide the titer color.",
  },
  setting_created_successfully: {
    Message_am: "ቅንብሩ (setting) በተሳካ ሁኔታ ወደ መተግበሪያው ተመዝግቧል።",
    Message_en: "The setting is created successfully.",
  },
  setting_not_found: {
    Message_am: "ቅንብሩ አልተገኘም።",
    Message_en: "The setting is not found.",
  },
  setting_updated_successfully: {
    Message_am: "ቅንብሩ በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "The setting is updated successfully.",
  },
  setting_maximum_document_size_invalid: {
    Message_am:
      "እባክዎ የሚፈቀደው የሰነድ ከፍተኛ መጠን በሜጋባይት (MB) መሆኑን ያቅርቡ። እንዲሁም ከዜሮ በላይ መሆኑን ያረጋግጡ።",
    Message_en:
      "Please provide the maximum allowed document size in megabytes (MB). Also, it should be greater than zero.",
  },
  letter_number_already_exists: {
    Message_am: "የደብዳቤ ቁጥር ቅጥያዎች ለተቋሙ አስቀድሞ ስለተመዘገቡ ፤ በድጋሚ መመዝገብ አይቻልም።",
    Message_en:
      "Since the letter number prefixes are already registered for the organization, registering again is not allowed.",
  },
  letter_number_prefix_required: {
    Message_am:
      "እባክዎ ለ ጉዳይ ፣ ድክመንት (ፋይል) ፣ ገቢ ድብዳቤ ፣ ወጪ ደብዳቤ ፣ ውጣዊ ማስታወሻ እና ቃለ-ጉባኤ የሚሆን የፋይል ቁጥር ቅጥያ ያስገቡ።",
    Message_en:
      "Please provide the prefix for the case, document, incoming letter, outgoing letter, internal memo, and minutes for the organization.",
  },
  letter_number_prefix_created: {
    Message_am: "የደብዳቤ ቁጥር ቅጥያዎች በተሳካ ሁኔታ ወደ መተግበሪያው ተመዝግበዋል።",
    Message_en: "The letter number prefixes are register successfully.",
  },
  letter_number_not_found: {
    Message_am: "የደብዳቤ ቁጥር ቅጥያው/ዎች አልተገኘም/ኙም።",
    Message_en: "The letter number is not found.",
  },
  letter_number_prefix_updated: {
    Message_am: "የደብዳቤ ቁጥር ቅጥያው በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "The letter number prefix is updated successfully.",
  },
  letter_number_resetopt_invalid: {
    Message_am: "እባክዎ ልክ የሆነ ደብዳቤ ቁጥር ቅጥያ ዳግም የማስጀመር አማራጭ ይምረጡ።",
    Message_en: "Please choose a valid reset option.",
  },
  letter_number_resetopt_successfully: {
    Message_am: "የደብዳቤ ቁጥር ቅጥያ ዳግም የማስጀመር ሂደት በተሳካ ሁኔታ ዘምኗል።",
    Message_en: "The letter number reset is done successfully..",
  },
  letter_accept_reject_invalid: {
    Message_en:
      "Please specify the status for the letter as either 'Accepted' or 'Rejected'.",
    Message_am:
      "እባክዎ ለደብዳቤው 'ተቀባይነት ያገኘ' ወይም 'ውድቅ የተደረገ' ከሚሉት አማራጮች ውስጥ ተገቢውን የሁኔታ ዓይነት ይጥቀሱ።",
  },
  system_unable_togenerate_printable: {
    Message_en:
      "The system is unable to generate the printable document. Please try again later.",
    Message_am: "መተግበሪያው/ሲስተሙ የሚታተመውን ሰነድ ማዘጋጀት ባለመቻሉ፣ እባክዎ ቆይተው እንደገና ይሞክሩ።",
  },
  docrep_foldername_required: {
    Message_en: "Please specify the name of the document repository folder.",
    Message_am: "እባክዎ የሰነድ ማከማቻ ማህደሩን (Folder) ስም በትክክል ይጥቀሱ።",
  },
  docrep_foldertype_required: {
    Message_en:
      "Please specify the category or type of the document repository folder. Select either 'Main Folder' or 'Sub Folder'.",
    Message_am:
      "እባክዎ የሰነድ ማከማቻ ማህደሩን (Folder) አይነት በትክክል ይጥቀሱ። እባክዎ 'ዋና ማህደር' ወይም 'ንዑስ ማህደር' ከሚሉት አማራጮች ውስጥ አንዱን ይምረጡ።",
  },
  docrep_mainfoldercreate_notauthorized: {
    Message_en:
      "You do not have the required permissions to create a main folder in the document repository.",
    Message_am: "በሰነድ ማከማቻው ውስጥ ዋና ማህደር ለመፍጠር የሚያስችል በቂ ፈቃድ የለዎትም።",
  },
  docrep_parentfolder_required: {
    Message_en:
      "Please specify the parent folder to create a sub-folder within the document repository.",
    Message_am:
      "በሰነድ ማከማቻው ውስጥ ንዑስ ማህደር ለመፍጠር፣ እባክዎ የበላይ (Parent) ማህደሩን በትክክል ይጥቀሱ።",
  },
  docrep_parentfolder_doesnotexist: {
    Message_en:
      "The specified parent folder could not be located in the document repository. Please verify the folder name and try again.",
    Message_am:
      "በሰነድ ማከማቻው ውስጥ የተጠቀሰው የበላይ (Parent) ማህደር አልተገኘም። እባክዎ ስሙን አረጋግጠው እንደገና ይሞክሩ።",
  },
  docrep_subfoldercreate_notauthorized: {
    Message_en:
      "You are not authorized to create sub-folders within the specified parent folder. Please obtain 'Edit' or 'ACL Management' permissions from the owning authority and try again.",
    Message_am:
      "በተጠቀሰው የበላይ (Parent) ማህደር ስር ንዑስ ማህደር የመፍጠር ፈቃድ የለዎትም። እባክዎ ከባለቤቱ ክፍል 'የማሻሻል' (Edit) ወይም 'የማህደር ቁጥጥር' (ACL Management) ፈቃድ አግኝተው እንደገና ይሞክሩ።",
  },
  docrep_owner_notauthorized: {
    Message_en:
      "The owning structure lacks the necessary permissions to manage the document repository. To proceed, the structure must be granted the required administrative rights: Repository Access (Get), Update, or Delete permissions.",
    Message_am:
      "ባለቤቱ መዋቅር የሰነድ ማከማቻውን ለማስተዳደር የሚያስችል በቂ ፈቃድ የለውም። በመሆኑም በመጀመሪያ የሰነድ ማከማቻውን የማግኘት (Get)፣ የማሻሻል (Update) ወይም የመሰረዝ (Delete) ፈቃድ እንዲሰጠው ማድረግ ያስፈልጋል።",
  },
  docrep_created_successfully: (folderName) => {
    return {
      Message_en: `The document repository folder '${folderName}' has been created successfully.`,
      Message_am: `የሰነድ ማከማቻ ማህደሩ '${folderName}' በተሳካ ሁኔታ ተፈጥሯል።`,
    };
  },
  docrep_not_found: {
    Message_en: "The document repository folder was not found.",
    Message_am: "የሰነድ ማከማቻ ማህደሩ አልተገኘም።",
  },
  docrep_updated_successfully: (folderName) => {
    return {
      Message_en: `The document repository folder '${folderName}' has been updated successfully.`,
      Message_am: `የሰነድ ማከማቻ ማህደሩ '${folderName}' በተሳካ ሁኔታ ዘምኗል።`,
    };
  },
  docrep_deleted_successfully: (folderName) => {
    return {
      Message_en: `The document repository folder '${folderName}' has been deleted successfully.`,
      Message_am: `የሰነድ ማከማቻ ማህደሩ '${folderName}' በተሳካ ሁኔታ ተሰርዟል።`,
    };
  },
  docrep_mainfolder_already_exists: {
    Message_en:
      "A main folder with this name already exists in the document repository. Please choose a unique name.",
    Message_am:
      "በተመሳሳይ ስም የተመዘገበ ዋና ማህደር በሰነድ ማከማቻው ውስጥ ቀድሞ ስለሚገኝ፣ እባክዎ ሌላ የተለየ ስም ይጠቀሙ።",
  },
  docrep_subfolder_already_exists: {
    Message_en:
      "A sub-folder with this name already exists under the specified parent folder. Please choose a unique name.",
    Message_am:
      "በተመሳሳይ ስም የተመዘገበ ንዑስ ማህደር በተጠቀሰው የበላይ (Parent) ማህደር ስር ቀድሞ ስለሚገኝ፣ እባክዎ ሌላ የተለየ ስም ይጠቀሙ።",
  },
  docrep_folder_already_exists: {
    Message_en:
      "A folder with this name already exists in the document repository. Please choose a unique name.",
    Message_am:
      "በተመሳሳይ ስም የተመዘገበ ማህደር በሰነድ ማከማቻው ውስጥ ቀድሞ ስለሚገኝ፣ እባክዎ ሌላ የተለየ ስም ይጠቀሙ።",
  },
  docrep_folder_already_exists_withsimilarname: (folderName) => {
    return {
      Message_en: `A folder with a similar name already exists in the document repository: '${folderName}'. Please choose a unique name.`,
      Message_am: `ከ '${folderName}' ጋር ተመሳሳይ ስም ያለው ማህደር በሰነድ ማከማቻው ውስጥ ቀድሞ ስለሚገኝ፣ እባክዎ ሌላ የተለየ ስም ይጠቀሙ።`,
    };
  },
  docrep_ownerstructure_required: {
    Message_en:
      "Please specify the owning structure for the document repository folder.",
    Message_am: "እባክዎ ለሰነድ ማከማቻ ማህደሩ ባለቤት የሆነውን መዋቅር በትክክል ይጥቀሱ።",
  },
  docrep_notification_successfully: (folderName) => {
    return {
      Message_en: `You have been assigned as the owner of the document repository folder '${folderName}'. You now have full permissions to manage this folder.`,
      Message_am: `ለእርሶ የሰነድ ማከማቻ ማህደሩ '${folderName}' ባለቤትነት ስልጣን ተሰጥቶዎታል። በመሆኑም ማህደሩን ለማስተዳደር የሚያስችል ሙሉ ፈቃድ ይኖርዎታል።`,
    };
  },
  docrep_parent_isrequired_forrestore: {
    Message_en:
      "To restore a deleted sub-folder, the parent folder must be restored first or it must currently exist in the repository.",
    Message_am:
      "የተሰረዘ ንዑስ ማህደርን ወደ ነበረበት ለመመለስ፣ የበላይ (Parent) ማህደሩ አስቀድሞ መመለስ ይኖርበታል ወይም ያልተሰረዘ መሆን አለበት።",
  },
  docrep_restore_successfully: () => {
    return {
      Message_en: `The document repository folder has been restored successfully.`,
      Message_am: `የሰነድ ማከማቻ ማህደሩ በተሳካ ሁኔታ ተመልሷል።`,
    };
  },
  docrep_mainfolder_notrequired: {
    Message_en:
      "If a parent folder is provided, the folder type cannot be 'Main Folder'; it must be a 'Sub-folder'.",
    Message_am:
      "የበላይ (Parent) ማህደር ከተመረጠ፣ የማህደሩ አይነት 'ዋና ማህደር' ሊሆን አይችልም፤ 'ንዑስ ማህደር' መሆን አለበት።",
  },
  docrep_folder_move_creates_cycle: {
    Message_en:
      "The selected parent folder is invalid as it would create a circular hierarchy. A folder cannot be moved into itself or into any of its sub-folders.",
    Message_am:
      "የተመረጠው የበላይ (Parent) ማህደር ተቀባይነት የለውም፤ ምክንያቱም ይህ በመዋቅሩ ውስጥ የማይቻል 'ዙር ዑደት' (Circular Hierarchy) ይፈጥራል። አንድን ማህደር በራሱ ስር ወይም በራሱ ንዑስ ማህደሮች ስር ማንቀሳቀስ አይቻልም።",
  },

  // New
  docrep_document_system_num_required: {
    Message_en:
      "The request could not be processed because the system number is missing. Please provide a valid system number and resubmit.",
    Message_am:
      "የስርዓት ቁጥር (System Number) ባለመጠቀሱ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ ቁጥር ያቅርቡና እንደገና ያስገቡ።",
  },
  docrep_document_title_required: {
    Message_en:
      "The request could not be processed because the document title is missing. Please provide a document title and resubmit.",
    Message_am:
      "የሰነድ ርዕስ ባለመጠቀሱ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ የሰነድ ርዕስ ያቅርቡና እንደገና ያስገቡ።",
  },
  docrep_document_type_required: {
    Message_en:
      "The request could not be processed because the document type is missing. Please select a valid document type and resubmit.",
    Message_am:
      "የሰነድ አይነት ባለመመረጡ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ የሰነድ አይነት ይምረጡና እንደገና ያስገቡ።",
  },
  docrep_invalid_document_type: {
    Message_en:
      "The request could not be processed because the provided document type is not recognized. Please select an approved document type and resubmit.",
    Message_am:
      "የቀረበው የሰነድ አይነት ስላልታወቀ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ የተፈቀደ የሰነድ አይነት ይምረጡና እንደገና ያስገቡ።",
  },
  docrep_other_document_type_required: {
    Message_en:
      "The 'Other Document Type' field is required when the document type is set to 'Other'. Please specify the document subtype and resubmit.",
    Message_am:
      "የሰነድ አይነት 'ሌላ (Other)' በሚሆንበት ጊዜ፣ የ'ሌላ የሰነድ አይነት' መስክ የግድ መሞላት አለበት። እባክዎ የሰነዱን ዝርዝር አይነት ይጥቀሱ።",
  },
  docrep_document_folder_required: {
    Message_en:
      "The parent document folder is not specified. Please select a valid document folder and resubmit.",
    Message_am:
      "የበላይ (Parent) የሰነድ ማህደሩ አልተጠቀሰም። እባክዎ ትክክለኛ ማህደር ይምረጡና እንደገና ያስገቡ።",
  },
  docrep_document_folder_not_found: {
    Message_en: "The specified document folder could not be found.",
    Message_am: "የተጠቀሰው የሰነድ ማህደር አልተገኘም።",
  },
  docrep_document_title_already_exists_in_folder: {
    Message_en:
      "A document with this title already exists in the selected folder. Please use a unique title and resubmit.",
    Message_am:
      "በተመረጠው ማህደር ውስጥ ተመሳሳይ ርዕስ ያለው ሰነድ አስቀድሞ አለ። እባክዎ ሌላ የተለየ ርዕስ ይጠቀሙ።",
  },
  docrep_invalid_owner_structure: {
    Message_en:
      "The provided owner structure identifier is invalid. Please select a valid structure and resubmit.",
    Message_am:
      "የቀረበው የባለቤት መዋቅር (Structure) መለያ ትክክል አይደለም። እባክዎ ትክክለኛ መዋቅር ይምረጡና እንደገና ያስገቡ።",
  },
  docrep_owner_structure_inactive_or_not_found: {
    Message_en:
      "The request could not be processed because the designated owner structure was not found, is inactive, or does not belong to the selected organization.",
    Message_am:
      "የተመረጠው ባለቤት መዋቅር ስላልተገኘ፣ ንቁ ስላልሆነ ወይም ከተመረጠው ድርጅት ጋር ስለማይዛመድ ጥያቄውን ማስተናገድ አልተቻለም።",
  },
  docrep_invalid_document_preparation_date: {
    Message_en:
      "The request could not be processed because the document preparation date is invalid. Please provide a valid date and resubmit.",
    Message_am:
      "የሰነድ ዝግጅት ቀኑ ትክክለኛ ስላልሆነ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ ቀን ያቅርቡና እንደገና ያስገቡ።",
  },
  docrep_invalid_document_received_date: {
    Message_en:
      "The request could not be processed because the document received date is invalid. Please provide a valid date and resubmit.",
    Message_am:
      "ሰነዱ የተቀበለበት ቀን ትክክለኛ ስላልሆነ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ ቀን ያቅርቡና እንደገና ያስገቡ።",
  },
  docrep_invalid_letter_type: {
    Message_en:
      "The request could not be processed because the provided letter type is not recognized. Please select an approved letter type and resubmit.",
    Message_am:
      "የቀረበው የደብዳቤ አይነት ስላልታወቀ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ የተፈቀደ የደብዳቤ አይነት ይምረጡና እንደገና ያስገቡ።",
  },
  docrep_invalid_document_received_by: {
    Message_en:
      "The 'Received By' field has an invalid format. Please provide a valid list of names and resubmit.",
    Message_am:
      "'የተቀባይ' (Received By) መስክ ቅርጸት ትክክል ስላልሆነ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ የስሞች ዝርዝር ያቅርቡና እንደገና ያስገቡ።",
  },
  docrep_document_file_required: {
    Message_en:
      "The request could not be processed because no file was provided. Please attach a PDF file and resubmit.",
    Message_am:
      "የሰነድ ፋይል ባለመያያዙ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ PDF ፋይል አያይዘው እንደገና ያስገቡ።",
  },
  docrep_document_file_invalid: {
    Message_en:
      "The attached file is invalid or corrupted. Please ensure it is a valid PDF and resubmit.",
    Message_am:
      "የተያያዘው ፋይል ትክክል ስላልሆነ ወይም ስለተበላሸ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ ትክክለኛ PDF ፋይል አያይዘው እንደገና ያስገቡ።",
  },
  docrep_document_file_too_large: {
    Message_en:
      "The attached file exceeds the 500MB size limit. Please compress the file or upload a smaller version.",
    Message_am:
      "የተያያዘው ፋይል መጠን ከ500MB ገደብ በላይ ስለሆነ ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ የፋይሉን መጠን ይቀንሱ (Compress) ወይም አነስተኛ PDF ፋይል ይጫኑ።",
  },
  docrep_document_file_pdf_only: {
    Message_en:
      "Only PDF files are permitted for this repository. Please attach a file with a .pdf extension.",
    Message_am:
      "ለዚህ ማከማቻ የሚፈቀዱት PDF ፋይሎች ብቻ በመሆናቸው ጥያቄውን ማስተናገድ አልተቻለም። እባክዎ .pdf ፋይል አያይዘው እንደገና ያስገቡ።",
  },
  docrep_document_file_upload_failed: (fileSize) => {
    return {
      Message_en: `Invalid file format. Please try again. The system only accepts '.pdf' files, and the file size must not exceed ${fileSize} MB.`,
      Message_am: `የፋይል ቅርጸቱ ትክክል ስላልሆነ እባክዎ እንደገና ይሞክሩ። መተግበሪያው የሚቀበለው '.pdf' ፋይሎችን ብቻ ሲሆን፣ መጠናቸውም ከ ${fileSize} MB መብለጥ የለበትም።`,
    };
  },
  docrep_document_file_created_successfully: (systemNum) => {
    return {
      Message_en: `The document with system number ${systemNum} has been created successfully.`,
      Message_am: `የስርዓት ቁጥሩ ${systemNum} የሆነው ሰነድ በተሳካ ሁኔታ ተመዝግቧል።`,
    };
  },
  docrep_document_file_deleted_successfully: (documentTitle, systemNum) => {
    return {
      Message_en: `The document (file) inside the folder '${documentTitle}' with system number ${systemNum} has been deleted successfully.`,
      Message_am: `በማህደር '${documentTitle}' ውስጥ የሚገኘው እና የስርዓት ቁጥሩ ${systemNum} የሆነው ሰነድ (ፋይል) በተሳካ ሁኔታ ተሰርዟል።`,
    };
  },
  docrep_document_file_notfound: {
    Message_en: "The document (file) could not be found.",
    Message_am: "ሰነዱ (ፋይሉ) አልተገኘም።",
  },
  q_case_request_not_found_or_active: {
    Message_en:
      "Some selected case requests were not found or are active for this organization.",
    Message_am: "አንዳንድ የተመረጡ የጉዳይ መጠየቂያዎች አልተገኙም ወይም በዚህ ተቋም ስር አገልግሎት ናቸው።",
  },
  docrep_acl_invalid_resource_type: {
    Message_en:
      "Invalid resource type. Allowed values are 'document' or 'folder'.",
    Message_am:
      "ልክ ያልሆነ የሃብት (Resource) አይነት፤ የሚፈቀዱት 'document' (ሰነድ) ወይም 'folder' (ማህደር) ብቻ ናቸው።",
  },

  docrep_acl_invalid_permission_value: {
    Message_en:
      "Invalid permission value. Use 'yes' or 'no' for view/edit/delete/manageAcl permissions.",
    Message_am:
      "ልክ ያልሆነ የፈቃድ እሴት (Value)፤ ለ view/edit/delete/manageAcl ፈቃዶች 'yes' ወይም 'no' ብቻ ይጠቀሙ።",
  },

  docrep_acl_missing_grantee_structure: {
    Message_en:
      "The grantee structure is required and must be a valid structure.",
    Message_am:
      "ፈቃድ ተቀባይ መዋቅር (Grantee Structure) የግድ አስፈላጊ ነው፤ እንዲሁም ትክክለኛ የመዋቅር መለያ መሆን አለበት።",
  },

  docrep_acl_invalid_expiresAt_format: {
    Message_en:
      "Invalid expiry date format. Please provide a valid date for 'expiresAt'.",
    Message_am:
      "ልክ ያልሆነ የማብቂያ ቀን (Expiry Date) ቅርጸት፤ እባክዎ ለ 'expiresAt' ትክክለኛ ቀን ያቅርቡ።",
  },

  docrep_acl_expiresAt_parse_failed: {
    Message_en:
      "The expiry date format is invalid. Please provide a valid 'expiresAt' date value.",
    Message_am:
      "የማብቂያ ቀን (Expiry Date) መረጃውን ማንበብ/መለየት አልተቻለም። እባክዎ ለ 'expiresAt' ትክክለኛ የቀን እሴት ያቅርቡ።",
  },

  docrep_acl_grantee_structure_not_found_or_inactive: {
    Message_en:
      "The selected grantee structure was not found or is inactive within this organization.",
    Message_am:
      "የተመረጠው ፈቃድ ተቀባይ መዋቅር (Grantee Structure) አልተገኘም ወይም በዚህ ተቋም ስር ንቁ አይደለም።",
  },

  docrep_acl_owner_structure_missing: {
    Message_en:
      "The resource owner structure could not be determined. Please retry or contact support.",
    Message_am:
      "የምንጩ ባለቤት መዋቅር (Owner Structure) መለየት አልተቻለም። እባክዎ እንደገና ይሞክሩ ወይም የቴክኒክ ድጋፍ ሰጪዎችን ያነጋግሩ።",
  },

  docrep_repository_grant_successfully_given: {
    Message_en: "Access has been granted successfully.",
    Message_am: "የመጠቀም ፈቃድ በተሳካ ሁኔታ ተሰጥቷል።",
  },
  docrep_access_expirydate_invalid: {
    Message_en:
      "The expiry date for the access grant must be later than the current time.",
    Message_am: "የፈቃዱ ማብቂያ ቀን ከአሁኑ ጊዜ በኋላ መሆን አለበት።",
  },
  docrep_acl_grant_already_exists: {
    Message_en:
      "An access grant for this resource already exists for the selected structure.",
    Message_am: "ለተመረጠው መዋቅር በዚህ ሰነድ/መዝገብ ላይ የመዳረሻ ፈቃድ አስቀድሞ ተሰጥቷል።",
  },
  docrep_grant_updated_successfully: {
    Message_en: "The access grant has been updated successfully.",
    Message_am: "የሰነድ/የመዝገብ የመዳረሻ ፈቃዱ በተሳካ ሁኔታ ዘምኗል።",
  },
  docrep_grant_revoked_successfully: {
    Message_en: "The access grant has been revoked successfully.",
    Message_am: "የሰነድ/የመዝገብ የመዳረሻ ፈቃዱ በተሳካ ሁኔታ ተነስቷል።",
  },
  docrep_grant_not_found: {
    Message_en: "The access grant is not found.",
    Message_am: "የሰነድ/የመዝገብ የመዳረሻ ፈቃዱ አልተገኘም።",
  },
  docrep_grant_cannotbe_updated: {
    Message_en: "Only active access grants can be updated.",
    Message_am: "ማዘመን የሚቻለው ንቁ የሰነድ/የመዝገብ የመዳረሻ ፈቃዶችን ብቻ ነው።",
  },
  docrep_version_restored_successfully: {
    Message_en: "The document version has been restored successfully.",
    Message_am: "የሰነዱ ዕትም በተሳካ ሁኔታ ወደ ነበረበት ተመልሷል።",
  },
  docrep_restore_failed: {
    Message_en:
      "Restore failed: an active document with the same title already exists, and an automatic rename could not be performed.",
    Message_am:
      "ወደ ነበረበት የመመለስ ተግባር አልተሳካም፤ ተመሳሳይ ርዕስ ያለው ሌላ ንቁ ሰነድ አስቀድሞ በመኖሩ እና የራስ-ሰር ዳግም ስያሜ (Automatic rename) አማራጭ ባለመገኘቱ ነው።",
  },

  outgoing_letter_invalid_detach: {
    Message_en:
      "To detach an attachment, please provide a valid detachment identifier.",
    Message_am: "አባሪን (Attachment) ከደብዳቤው ላይ ለመለየት፣ እባክዎ ትክክለኛ መለያ እሴት ያቅርቡ።",
  },

  organization_url_required: {
    Message_en:
      "The Base URL is required for external organization integration.",
    Message_am: "ለውጪ ተቋም ትስስር የድረ-ገፅ አድራሻ (Base URL) ያስፈልጋል።",
  },
  organization_invalid_base_url: {
    Message_en:
      "Please provide a valid base URL (e.g., https://organization.example.com).",
    Message_am:
      "እባክዎ ትክክለኛ የድረ-ገፅ አድራሻ (Base URL) ያስገቡ (ምሳሌ፦ https://organization.example.com)።",
  },

  bootstrap_connection_not_configured: {
    Message_en:
      "The connection to be established between the organizations has not been successfully configured.",
    Message_am: "በተቋማቱ መካከል ሊኖር የሚገባው ግንኙነት በተሳካ ሁኔታ አልተዋቀረም።",
  },
  bootstrap_connection_request_not_authorized: {
    Message_en:
      "The communication request between the organizations is unauthorized.",
    Message_am: "በተቋማቱ መካከል ያለውን ግንኙነት ለመፍጠር የቀረበው ጥያቄ ፈቃድ የለውም።",
  },
  bootstrap_connection_request_failed: {
    Message_en:
      "The connection request between the two organizations has failed.",
    Message_am: "በሁለቱ ተቋማት መካከል የቀረበው የግንኙነት ጥያቄ አልተሳካም።",
  },

  inter_org_request_unauthorized: {
    Message_en:
      "The inter-organizational communication request is unauthorized.",
    Message_am: "በተቋማት መካከል የተላከው የግንኙነት ጥያቄ ፈቃድ የለውም።",
  },
  unknown_org_request_unauthorized: {
    Message_en:
      "An unauthorized communication request from an unknown organization has failed.",
    Message_am: "ያልታወቀ ተቋም ያቀረበው የግንኙነት ጥያቄ ፈቃድ የሌለው በመሆኑ አልተሳካም።",
  },
  all_required_fields_for_extorg: {
    Message_en:
      "The subject, reference number (nimera), sent date, and main letter attachment are required to proceed.",
    Message_am:
      "ደብዳቤውን ለመላክ ርዕስ፣ የደብዳቤ ቁጥር (ንምራ)፣ የተላከበት ቀን እና ዋናው የደብዳቤ አባሪ የግድ አስፈላጊ ናቸው።",
  },
  final_generated_letter_missing: {
    Message_en:
      "Please provide the final generated letter to be sent to the receivers.",
    Message_am: "እባክዎ ለተቀባዮች የሚላከውን የመጨረሻውን የተዘጋጀ ደብዳቤ ያቅርቡ።",
  },
  invalid_file_type_and_size: (pdfForExtOrg) => {
    return {
      Message_en: `Invalid file format or size. Only '.pdf' files under ${pdfForExtOrg} MB are accepted. Please try again.`,
      Message_am: `ልክ ያልሆነ የፋይል አይነት ወይም መጠን፤ የሚፈቀደው የ'.pdf' ፋይል ሆኖ መጠኑ ከ ${pdfForExtOrg} ሜባ (MB) በታች መሆን አለበት። እባክዎ እንደገና ይሞክሩ።`,
    };
  },

  sent_successfully_extorg: {
    Message_en: "The letter has been sent successfully.",
    Message_am: "ደብዳቤው በተሳካ ሁኔታ ተልኳል።",
  },
  valid_baseurl_required: {
    Message_en: "A valid base URL is required to establish the connection.",
    Message_am: "ትክክለኛ የመነሻ አድራሻ (Base URL) የግድ ያስፈልጋል።",
  },
  invalid_connection_key: {
    Message_en:
      "The connection key must be exactly 8 uppercase alphanumeric characters (A-Z and 0-9).",
    Message_am:
      "የግንኙነት ቁልፉ (Connection key) በትክክል 8 ቁምፊዎች ሆኖ፣ ትላልቅ የእንግሊዝኛ ፊደላት (A-Z) እና ቁጥሮችን (0-9) ብቻ የያዘ መሆን አለበት።",
  },
  duplicate_base_connection_failed: {
    Message_en:
      "This combination of Base URL and Connection Key already exists.",
    Message_am:
      "ይህ የመነሻ አድራሻ (Base URL) እና የግንኙነት ቁልፍ (Connection Key) ጥምረት አስቀድሞ ተመዝግቧል።",
  },

  // 16-03-2026
  invalid_print_report_type: {
    Message_en:
      "A valid report type is required. Please use 'user' or 'structure'.",
    Message_am:
      "ትክክለኛ የሪፖርት አይነት ያስፈልጋል። እባክዎ 'የተጠቃሚ' ወይም 'የመዋቅር' የሚሉትን አማራጮች ይጠቀሙ።",
  },
  invalid_print_report_period_type: {
    Message_en:
      "A valid report period type is required. Use 'overall' or 'time specific'.",
    Message_am:
      "ትክክለኛ የሪፖርት የጊዜ ገደብ (Period) አይነት ያስፈልጋል። 'መሉ ሪፖርት' ወይም 'በቀን የተወሰነ ሪፖርት' ይጠቀሙ።",
  },
  time_specific_report_dates_required: {
    Message_en:
      "Both start and end dates are required for a time-specific report.",
    Message_am: "ለተወሰነ ጊዜ ሪፖርት የመነሻ እና የመጨረሻ ቀናት የግድ ያስፈልጋሉ።",
  },
  invalid_print_report_from_date: {
    Message_en: "A valid start date is required.",
    Message_am: "ትክክለኛ መነሻ ቀን ያስፈልጋል።",
  },
  invalid_print_report_to_date: {
    Message_en: "A valid end date is required.",
    Message_am: "ትክክለኛ ማብቂያ ቀን ያስፈልጋል።",
  },
  invalid_print_report_date_range: {
    Message_en: "The start date cannot be later than the end date.",
    Message_am: "መነሻ ቀን ከማብቂያ ቀን በኋላ ሊሆን አይችልም።",
  },
  valid_report_user_required: {
    Message_en: "A valid user is required to generate the user report.",
    Message_am: "የተጠቃሚ ሪፖርት ለማውጣት ትክክለኛ የተጠቃሚ መለያ ያስፈልጋል።",
  },
  valid_report_structure_required: {
    Message_en:
      "A valid structure is required to generate the structure report.",
    Message_am: "የመዋቅር ሪፖርት ለማውጣት ትክክለኛ ሲስተም ላይ ያለ መዋቅር ያስፈልጋል።",
  },
  report_user_not_found: {
    Message_en: "The requested user was not found.",
    Message_am: "የተጠየቀው ተጠቃሚ አልተገኘም።",
  },
  report_structure_not_found: {
    Message_en: "The requested structure was not found.",
    Message_am: "የተጠየቀው መዋቅር አልተገኘም።",
  },

  // 18-03-2026

  valid_printable_case_report_organization_required: {
    Message_en:
      "A valid organization is required to generate the printable case report.",
    Message_am: "የሚታተም የጉዳይ ሪፖርት ለማዘጋጀት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },

  printable_case_report_organization_not_found: {
    Message_en: "The requested organization was not found.",
    Message_am: "የተጠየቀው ተቋም አልተገኘም።",
  },

  requested_printable_case_report_organization_out_of_scope: {
    Message_en: "The requested organization is outside the requester's scope.",
    Message_am: "የተጠየቀው ተቋም ከጠያቂው የፈቃድ ወሰን ውጭ ነው።",
  },

  invalid_printable_case_report_type: {
    Message_en: "The report type must be either 'overall' or 'time specific'.",
    Message_am:
      "የሪፖርቱ አይነት 'ሙሉ' (Overall) ወይም 'በጊዜ የተገደበ' (Time Specific) መሆን አለበት።",
  },

  time_specific_printable_case_report_dates_required: {
    Message_en:
      "Both from and to dates are required for a time-specific printable case report.",
    Message_am: "በጊዜ የተገደበ የሚታተም የጉዳይ ሪፖርት ለማዘጋጀት መነሻና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },

  invalid_printable_case_report_from_date: {
    Message_en: "The provided 'from' date is invalid.",
    Message_am: "የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },

  invalid_printable_case_report_to_date: {
    Message_en: "The provided 'to' date is invalid.",
    Message_am: "የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },

  invalid_printable_case_report_date_range: {
    Message_en: "The 'from' date cannot be later than the 'to' date.",
    Message_am: "መነሻው ቀን ከማብቂያው ቀን በኋላ ሊሆን አይችልም።",
  },

  // 19-03-2026

  valid_printable_outgoing_report_organization_required: {
    Message_en:
      "A valid organization is required for the printable outgoing letter report.",
    Message_am: "ለሚታተም የወጪ ደብዳቤ ሪፖርት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },

  invalid_printable_outgoing_report_type: {
    Message_en:
      "The report type is invalid. Allowed values are 'overall' and 'time specific'.",
    Message_am:
      "የሪፖርቱ አይነት ልክ አይደለም። የሚፈቀዱት 'overall' (አጠቃላይ) እና 'time specific' (በጊዜ የተገደበ) ብቻ ናቸው።",
  },

  time_specific_printable_outgoing_report_dates_required: {
    Message_en:
      "Both 'from' and 'to' dates are required for a time-specific outgoing letter report.",
    Message_am: "በጊዜ ለተገደበ የወጪ ደብዳቤ ሪፖርት መነሻ እና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },

  invalid_printable_outgoing_report_from_date: {
    Message_en: "The provided 'from' date is invalid.",
    Message_am: "የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },

  invalid_printable_outgoing_report_to_date: {
    Message_en: "The provided 'to' date is invalid.",
    Message_am: "የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },

  invalid_printable_outgoing_report_date_range: {
    Message_en:
      "The provided date range is invalid. The 'from' date must be earlier than or equal to the 'to' date.",
    Message_am:
      "የተሰጠው የጊዜ ገደብ ልክ አይደለም። መነሻው ቀን ከማብቂያው ቀን ጋር እኩል መሆን ወይም መቅደም አለበት።",
  },

  printable_outgoing_report_organization_not_found: {
    Message_en:
      "The requested organization for the printable outgoing letter report was not found.",
    Message_am: "ለሚታተም የወጪ ደብዳቤ ሪፖርት የተጠየቀው ተቋም አልተገኘም።",
  },

  requested_printable_outgoing_report_organization_out_of_scope: {
    Message_en:
      "The requested organization is outside the requester's permitted scope.",
    Message_am: "የተጠየቀው ተቋም ከጠያቂው የፈቃድ ወሰን ውጭ ነው።",
  },

  // 20-03-2026

  valid_printable_internal_memo_report_organization_required: {
    Message_en:
      "A valid organization is required for the printable internal memo analytics report.",
    Message_am: "ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },
  invalid_printable_internal_memo_report_type: {
    Message_en:
      "The printable internal memo analytics report type is invalid. Allowed values are 'overall' or 'time specific'.",
    Message_am:
      "የሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት አይነት ልክ አይደለም። የሚፈቀዱት 'overall' (አጠቃላይ) ወይም 'time specific' (በጊዜ የተገደበ) ብቻ ናቸው።",
  },
  time_specific_printable_internal_memo_report_dates_required: {
    Message_en:
      "Both from and to dates are required for a time-specific printable internal memo analytics report.",
    Message_am:
      "በጊዜ ለተገደበ የሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት መነሻ እና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },
  invalid_printable_internal_memo_report_from_date: {
    Message_en:
      "The provided 'from' date for the printable internal memo analytics report is invalid.",
    Message_am: "ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },
  invalid_printable_internal_memo_report_to_date: {
    Message_en:
      "The provided 'to' date for the printable internal memo analytics report is invalid.",
    Message_am: "ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },
  invalid_printable_internal_memo_report_date_range: {
    Message_en:
      "The date range for the printable internal memo analytics report is invalid.",
    Message_am: "ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት የተሰጠው የጊዜ ገደብ ልክ አይደለም።",
  },
  printable_internal_memo_report_organization_not_found: {
    Message_en:
      "The requested organization for the printable internal memo analytics report was not found.",
    Message_am: "ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት የተጠየቀው ተቋም አልተገኘም።",
  },
  requested_printable_internal_memo_report_organization_out_of_scope: {
    Message_en:
      "The requested organization is outside the user's authorized scope for printable internal memo analytics reports.",
    Message_am: "የተጠየቀው ተቋም ለሚታተም የውስጥ ማስታወሻ የትንተና ሪፖርት ከተጠቃሚው የፈቃድ ወሰን ውጭ ነው።",
  },

  // 20-03-2026 second

  valid_printable_incoming_letter_report_organization_required: {
    Message_en:
      "A valid organization is required for the printable incoming letter analytics report.",
    Message_am: "ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },
  invalid_printable_incoming_letter_report_type: {
    Message_en:
      "The printable incoming letter analytics report type is invalid. Allowed values are 'overall' or 'time specific'.",
    Message_am:
      "የሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት አይነት ልክ አይደለም። የሚፈቀዱት 'overall' (አጠቃላይ) ወይም 'time specific' (በጊዜ የተገደበ) ብቻ ናቸው።",
  },
  time_specific_printable_incoming_letter_report_dates_required: {
    Message_en:
      "Both from and to dates are required for a time-specific printable incoming letter analytics report.",
    Message_am:
      "በጊዜ ለተገደበ የሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት መነሻ እና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },
  invalid_printable_incoming_letter_report_from_date: {
    Message_en:
      "The provided 'from' date for the printable incoming letter analytics report is invalid.",
    Message_am: "ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },
  invalid_printable_incoming_letter_report_to_date: {
    Message_en:
      "The provided 'to' date for the printable incoming letter analytics report is invalid.",
    Message_am: "ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },
  invalid_printable_incoming_letter_report_date_range: {
    Message_en:
      "The date range for the printable incoming letter analytics report is invalid.",
    Message_am: "ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት የተሰጠው የጊዜ ገደብ ልክ አይደለም።",
  },
  printable_incoming_letter_report_organization_not_found: {
    Message_en:
      "The requested organization for the printable incoming letter analytics report was not found.",
    Message_am: "ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት የተጠየቀው ተቋም አልተገኘም።",
  },
  requested_printable_incoming_letter_report_organization_out_of_scope: {
    Message_en:
      "The requested organization is outside the user's authorized scope for printable incoming letter analytics reports.",
    Message_am: "የተጠየቀው ተቋም ለሚታተም የገቢ ደብዳቤ የትንተና ሪፖርት ከተጠቃሚው የፈቃድ ወሰን ውጭ ነው።",
  },

  // 20-03-2026 third

  valid_printable_minutes_report_organization_required: {
    Message_en:
      "A valid organization is required for the printable minutes analytics report.",
    Message_am: "ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },
  invalid_printable_minutes_report_type: {
    Message_en:
      "The printable minutes analytics report type is invalid. Allowed values are 'overall' or 'time specific'.",
    Message_am:
      "የሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት አይነት ልክ አይደለም። የሚፈቀዱት 'overall' (አጠቃላይ) ወይም 'time specific' (በጊዜ የተገደበ) ብቻ ናቸው።",
  },
  time_specific_printable_minutes_report_dates_required: {
    Message_en:
      "Both from and to dates are required for a time-specific printable minutes analytics report.",
    Message_am:
      "በጊዜ ለተገደበ የሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት መነሻ እና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },
  invalid_printable_minutes_report_from_date: {
    Message_en:
      "The provided from date for the printable minutes analytics report is invalid.",
    Message_am: "ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },
  invalid_printable_minutes_report_to_date: {
    Message_en:
      "The provided to date for the printable minutes analytics report is invalid.",
    Message_am: "ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },
  invalid_printable_minutes_report_date_range: {
    Message_en:
      "The date range for the printable minutes analytics report is invalid.",
    Message_am: "ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት የተሰጠው የጊዜ ገደብ ልክ አይደለም።",
  },
  printable_minutes_report_organization_not_found: {
    Message_en:
      "The requested organization for the printable minutes analytics report was not found.",
    Message_am: "ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት የተጠየቀው ተቋም አልተገኘም።",
  },
  requested_printable_minutes_report_organization_out_of_scope: {
    Message_en:
      "The requested organization is outside the user's authorized scope for printable minutes analytics reports.",
    Message_am: "የተጠየቀው ተቋም ለሚታተም የቃለ-ጉባዔ የትንተና ሪፖርት ከተጠቃሚው የፈቃድ ወሰን ውጭ ነው።",
  },

  // 21-03-2026

  valid_printable_document_repository_report_organization_required: {
    Message_en:
      "A valid organization is required to generate the printable document repository report.",
    Message_am: "የሚታተም የሰነድ ማከማቻ ሪፖርት ለማዘጋጀት ትክክለኛ ተቋም መምረጥ ያስፈልጋል።",
  },

  invalid_printable_document_repository_report_type: {
    Message_en:
      "The report type is invalid. Allowed values are 'overall' or 'time specific'.",
    Message_am:
      "የሪፖርቱ አይነት ልክ አይደለም። የሚፈቀዱት 'overall' (አጠቃላይ) ወይም 'time specific' (በጊዜ የተገደበ) ብቻ ናቸው።",
  },

  time_specific_printable_document_repository_report_dates_required: {
    Message_en:
      "Both from and to dates are required for a time-specific printable document repository report.",
    Message_am: "በጊዜ ለተገደበ የሚታተም የሰነድ ማከማቻ ሪፖርት መነሻ እና ማብቂያ ቀናት ሁለቱም ያስፈልጋሉ።",
  },

  invalid_printable_document_repository_report_from_date: {
    Message_en:
      "The provided 'from' date for the printable document repository report is invalid.",
    Message_am: "ለሚታተም የሰነድ ማከማቻ ሪፖርት የተሰጠው መነሻ ቀን ልክ አይደለም።",
  },

  invalid_printable_document_repository_report_to_date: {
    Message_en:
      "The provided 'to' date for the printable document repository report is invalid.",
    Message_am: "ለሚታተም የሰነድ ማከማቻ ሪፖርት የተሰጠው ማብቂያ ቀን ልክ አይደለም።",
  },

  invalid_printable_document_repository_report_date_range: {
    Message_en:
      "The selected date range for the printable document repository report is invalid.",
    Message_am: "ለሚታተም የሰነድ ማከማቻ ሪፖርት የተመረጠው የጊዜ ገደብ ልክ አይደለም።",
  },

  printable_document_repository_report_organization_not_found: {
    Message_en:
      "The requested organization for the printable document repository report was not found.",
    Message_am: "ለሚታተም የሰነድ ማከማቻ ሪፖርት የተጠየቀው ተቋም አልተገኘም።",
  },

  requested_printable_document_repository_report_organization_out_of_scope: {
    Message_en:
      "The requested organization is outside the permitted scope for the printable document repository report.",
    Message_am: "የተጠየቀው ተቋም ለሚታተም የሰነድ ማከማቻ ሪፖርት ከተፈቀደው የሥራ ወሰን ውጭ ነው።",
  },

  // New messages for 01-04-2026
  minutes_organization_settings_not_found: {
    Message_en:
      "Unable to locate the organizational settings required for generating the minute.",
    Message_am: "ለቃለ-ጉባዔ ዝግጅት የሚያስፈልጉ የተቋሙ መቼቶች (Settings) አልተገኙም።",
  },

  minutes_letter_number_configuration_not_found: {
    Message_en:
      "The letter number sequence configuration for minutes preparation is missing or not defined.",
    Message_am: "ለቃለ-ጉባዔ ዝግጅት የሚያገለግል የደብዳቤ ቁጥር ቅንብር (Configuration) አልተገኘም።",
  },

  account_already_shared_with_same_user_in_same_structure: {
    Message_en:
      "Active account sharing already exists for this user within the same organizational structure.",
    Message_am: "ለዚህ ተጠቃሚ በተመሳሳይ የተቋም መዋቅር ውስጥ ንቁ የሆነ የመለያ መጋራት ቀድሞ ተመዝግቧል።",
  },

  outgoing_letter_already_output_or_verified: {
    Message_en:
      "The outgoing letter has already been marked as output or verified, and cannot be restored.",
    Message_am: "የወጪ ደብዳቤው ቀደም ብሎ የወጣ ወይም የተረጋገጠ ስለሆነ ወደ ነበረበት መመለስ አይቻልም።",
  },

  internal_memo_already_output: {
    Message_en:
      "The internal memo has already been marked as output and cannot be restored.",
    Message_am: "የውስጥ ማስታወሻው ቀደም ብሎ የወጣ ስለሆነ ወደ ነበረበት መመለስ አይቻልም።",
  },
};

module.exports = responselanguage;
