import createIntl, { useIntl } from "create-intl";

const intl = createIntl({
  locale: "en",
  messages: { hello: "Hello, {name}!" },
});

function Greeting() {
  const local = useIntl();
  return (
    <p>
      {local("hello", { name: "Alex" })} ({local.getLocale()})
    </p>
  );
}

export default intl.withProvider()(Greeting);
