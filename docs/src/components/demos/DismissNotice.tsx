import createIntl, { useIntl } from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: { close: "Close", reopen: "Reopen", saved: "Changes saved" },
});

function Notice() {
  const translations = useIntl();
  const [visible, setVisible] = useState(true);
  return visible ? (
    <div>
      {translations("saved")}
      <button aria-label={translations.formatMessage("close")} onClick={() => setVisible(false)}>
        ×
      </button>
    </div>
  ) : (
    <button onClick={() => setVisible(true)}>{translations("reopen")}</button>
  );
}

export default function DismissNotice() {
  return (
    <intl.Provider>
      <Notice />
    </intl.Provider>
  );
}
