import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({ locale: "zh-CN" });
const paidAt = new Date("2026-06-18T23:00:00Z");

export default function Order() {
  const [timeZone, setZone] = useState("UTC");
  return (
    <div>
      <label>
        Time zone{" "}
        <select value={timeZone} onChange={(e) => setZone(e.target.value)}>
          <option>UTC</option>
          <option>Asia/Shanghai</option>
        </select>
      </label>
      <output>{intl.date(paidAt, { dateStyle: "long", timeZone })}</output>
    </div>
  );
}
