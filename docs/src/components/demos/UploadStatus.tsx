import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: {
    uploadStatus:
      "{status, select, complete {{count, plural, one {# file uploaded} other {# files uploaded}}} other {Uploading…}}",
  },
});

export default function UploadStatus() {
  const [status, setStatus] = useState("uploading");
  const [count, setCount] = useState(1);
  return (
    <div>
      <label>
        Upload status{" "}
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="uploading">Uploading</option>
          <option value="complete">Complete</option>
        </select>
      </label>
      <label>
        File count{" "}
        <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
          <option value={1}>1</option>
          <option value={3}>3</option>
        </select>
      </label>
      <output>{intl.formatMessage("uploadStatus", { status, count })}</output>
    </div>
  );
}
