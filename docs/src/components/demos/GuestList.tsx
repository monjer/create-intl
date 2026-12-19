import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: {
    guestSummary:
      "{attendeeCount, plural, offset:1 =0 {Nobody} =1 {You} one {You and # guest} other {You and # guests}}",
  },
});

export default function GuestList() {
  const [attendeeCount, setAttendeeCount] = useState(2);
  return (
    <div>
      <label>
        Attendees{" "}
        <select
          value={attendeeCount}
          onChange={(event) => setAttendeeCount(Number(event.target.value))}
        >
          <option value={2}>2</option>
          <option value={0}>0</option>
          <option value={1}>1</option>
          <option value={4}>4</option>
        </select>
      </label>
      <output>{intl.formatMessage("guestSummary", { attendeeCount })}</output>
    </div>
  );
}
