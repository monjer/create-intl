import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { saveStatus: "{status, select, saved {Saved} saving {Saving…} other {Unsaved}}" },
});

export default function SaveStatus() {
  const [status, setStatus] = useState("saving");
  return (
    <div>
      <label>
        Save status{" "}
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="saving">saving</option>
          <option value="saved">saved</option>
          <option value="unsaved">unsaved</option>
        </select>
      </label>
      <output>{intl.formatMessage("saveStatus", { status })}</output>
    </div>
  );
}
