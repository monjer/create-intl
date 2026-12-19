import createIntl from "create-intl";
import { useState } from "react";

const messages = {
  "profile.title": "Profile",
  "profile.save": "Save",
  "profile.cancel": "Cancel",
};

export default function CatalogPreview() {
  const [intl] = useState(() => createIntl({ locale: "en", messages }));
  const [original] = useState(() => intl.getMessages());
  const [previewing, setPreviewing] = useState(false);

  function togglePreview() {
    if (previewing) intl.setMessages(original);
    else intl.addMessages({ "profile.save": "Save changes" });
    setPreviewing(!previewing);
  }

  return (
    <div>
      <button onClick={togglePreview}>{previewing ? "Restore" : "Preview"}</button>
      <output>{intl.formatMessage("profile.save")}</output>
      <small>{intl.formatMessage("profile.cancel")}</small>
    </div>
  );
}
