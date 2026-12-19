import createIntl, { useIntl } from "create-intl";
import { useState } from "react";

const widgetIntl = createIntl();

function DownloadCount() {
  const intl = useIntl();
  const [downloads, setDownloads] = useState(1200);
  return (
    <div lang={intl.getLocale()}>
      <button onClick={() => setDownloads((count) => count + 1)}>+1</button>
      <output>{intl.number(downloads)} Downloads</output>
    </div>
  );
}

export default widgetIntl.withProvider({ locale: "de-DE" })(DownloadCount);
