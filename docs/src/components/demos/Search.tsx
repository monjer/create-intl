import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: { search: "Search {category}" },
});

export default function Search() {
  const [category, setCategory] = useState("books");
  const label = intl.formatMessage("search", { category });
  return (
    <div>
      <select
        aria-label="Category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        <option>books</option>
        <option>movies</option>
      </select>
      <code>{intl.getMessage("search")}</code>
      <input aria-label={label} placeholder={label} />
    </div>
  );
}
