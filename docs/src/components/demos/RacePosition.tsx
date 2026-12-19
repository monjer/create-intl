import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: {
    racePosition: "{position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}",
  },
});

export default function RacePosition() {
  const [position, setPosition] = useState(1);
  return (
    <div>
      <label>
        Position{" "}
        <select value={position} onChange={(event) => setPosition(Number(event.target.value))}>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={11}>11</option>
          <option value={21}>21</option>
          <option value={23}>23</option>
        </select>
      </label>
      <output>{intl.formatMessage("racePosition", { position })}</output>
    </div>
  );
}
