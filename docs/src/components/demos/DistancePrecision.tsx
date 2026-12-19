import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { distanceComparison: "{distance, number, ::.##} km · {distance, number, ::.00} km" },
});

export default function DistancePrecision() {
  const [distance, setDistance] = useState(2.456);
  return (
    <div>
      <label>
        Distance{" "}
        <select value={distance} onChange={(event) => setDistance(Number(event.target.value))}>
          <option value={2.456}>2.456</option>
          <option value={2.5}>2.5</option>
        </select>
      </label>
      <output>{intl.formatMessage("distanceComparison", { distance })}</output>
    </div>
  );
}
