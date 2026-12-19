import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { photoCount: "{count, plural, =0 {No photos} one {# photo} other {# photos}}" },
});

export default function Photos() {
  const [count, setCount] = useState(3);
  return (
    <div>
      <label>
        Photo count{" "}
        <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
          <option value={3}>3</option>
          <option value={0}>0</option>
          <option value={1}>1</option>
        </select>
      </label>
      <output>{intl.formatMessage("photoCount", { count })}</output>
    </div>
  );
}
