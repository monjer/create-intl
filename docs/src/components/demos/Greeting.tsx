import createIntl, { useIntl } from "create-intl";

const intl = createIntl({
  locale: "en",
  messages: { hello: "Hello, {name}!" },
});

function Greeting() {
  const { locale } = useIntl();
  return (
    <p>
      {intl("hello", { name: "Alex" })} ({locale})
    </p>
  );
}

export default intl.withProvider()(Greeting);
