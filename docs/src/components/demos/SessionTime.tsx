import createIntl from "create-intl";
import { useState } from "react";

const sessions = [new Date("2026-06-12T14:05:00Z"), new Date("2026-06-13T09:30:00Z")];
const intl = createIntl({
  locale: "en-US",
  timeZone: "UTC",
  messages: { sessionTime: "{startsAt, date, medium} at {startsAt, time, short} UTC" },
});

export default function SessionTime() {
  const [sessionIndex, setSessionIndex] = useState(0);
  return (
    <div>
      <label>
        Session{" "}
        <select
          value={sessionIndex}
          onChange={(event) => setSessionIndex(Number(event.target.value))}
        >
          <option value={0}>Session 1</option>
          <option value={1}>Session 2</option>
        </select>
      </label>
      <output>{intl.formatMessage("sessionTime", { startsAt: sessions[sessionIndex] })}</output>
    </div>
  );
}
