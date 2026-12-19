import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({ locale: "en-US" });

export default function DistanceUnits() {
  const [meters, setMeters] = useState(2500);
  return (
    <div>
      <label>
        Meters{" "}
        <select value={meters} onChange={(event) => setMeters(Number(event.target.value))}>
          <option>2500</option>
          <option>1234.567</option>
        </select>
      </label>
      <output>
        {intl.number(meters, { maximumFractionDigits: 2 })} m ·{" "}
        {intl.number(meters / 1000, {
          style: "unit",
          unit: "kilometer",
          unitDisplay: "long",
          maximumFractionDigits: 2,
        })}
      </output>
    </div>
  );
}
