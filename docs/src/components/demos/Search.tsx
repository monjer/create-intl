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
      <select aria-label="Category" onChange={(e) => setCategory(e.target.value)}>
        <option>books</option>
        <option>movies</option>
      </select>
      <input aria-label={label} placeholder={label} />
    </div>
  );
}
