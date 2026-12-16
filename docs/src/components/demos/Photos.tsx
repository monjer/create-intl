import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: {
    photos: "{count, plural, =0 {No photos} one {# photo} other {# photos}}",
  },
});

export default function Photos() {
  const [count, setCount] = useState(3);
  return (
    <div>
      <label>
        Photo count{" "}
        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {[0, 1, 3].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <output>{intl("photos", { count })}</output>
    </div>
  );
}
