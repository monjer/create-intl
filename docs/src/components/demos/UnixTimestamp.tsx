import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({ locale: "zh-CN", timeZone: "Asia/Shanghai" });

export default function UnixTimestamp() {
  const [seconds, setSeconds] = useState(1718751600);
  return (
    <div>
      <label>
        Unix seconds{" "}
        <select value={seconds} onChange={(event) => setSeconds(Number(event.target.value))}>
          <option>1718751600</option>
          <option>1718755200</option>
        </select>
      </label>
      <output>{intl.date(seconds * 1000, { dateStyle: "medium", timeStyle: "short" })}</output>
    </div>
  );
}
