"use client"

import { useState } from "react"
import createIntl from "@/lib/create-intl"
import { messages } from "@/lib/messages"
import { Button } from "@/components/ui/button"

const intl = createIntl({
  locale: "en",
  messages: messages.en,
  onError: (error) => {
    console.warn(`[Intl Error] ${error.code}: ${error.message}`, error.key || "")
  },
})

function MyButton() {
  return (
    <Button size="sm" onClick={() => alert("Button clicked!")}>
      Click Me
    </Button>
  )
}

function MyLink() {
  return (
    <a
      href="#"
      className="text-primary underline hover:no-underline"
      onClick={(e) => {
        e.preventDefault()
        alert("Link clicked!")
      }}
    >
      Custom Link
    </a>
  )
}

function IntlDemo() {
  const [locale, setLocale] = useState<"en" | "zh">("en")
  const [photoCount, setPhotoCount] = useState(0)

  const handleLocaleChange = (newLocale: "en" | "zh") => {
    setLocale(newLocale)
    intl.setMessages(messages[newLocale])
    intl.setLocale(newLocale)
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Intl HTML Demo</h1>
          <div className="flex gap-2">
            <button
              onClick={() => handleLocaleChange("en")}
              className={`px-4 py-2 rounded ${locale === "en" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              English
            </button>
            <button
              onClick={() => handleLocaleChange("zh")}
              className={`px-4 py-2 rounded ${locale === "zh" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              中文
            </button>
          </div>
        </div>

        {/* ICU Message Format Demo */}
        <div className="p-4 border rounded-lg border-primary bg-primary/5">
          <h2 className="text-xl font-semibold mb-4">ICU Message Format Demo</h2>

          <div className="flex items-center gap-4 mb-6">
            <span>Photo Count:</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setPhotoCount(Math.max(0, photoCount - 1))}>
                -
              </Button>
              <span className="w-8 text-center font-mono">{photoCount}</span>
              <Button size="sm" variant="outline" onClick={() => setPhotoCount(photoCount + 1)}>
                +
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {/* Plural */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Plural (text only):</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('photos.plural', { numPhotos: ${photoCount} })`}
              </pre>
              <div className="font-medium">{intl.html("photos.plural", { numPhotos: photoCount })}</div>
            </section>

            {/* Plural with HTML */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Plural (with HTML):</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('photos.plural.html', { numPhotos: ${photoCount} })`}
              </pre>
              <div className="font-medium [&_mark]:bg-yellow-200 [&_mark]:px-1">
                {intl.html("photos.plural.html", { numPhotos: photoCount })}
              </div>
            </section>

            {/* Select */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Select (gender):</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('gender.select.html', { gender: 'female' })`}
              </pre>
              <div className="font-medium flex gap-4">
                <span>Male: {intl.html("gender.select.html", { gender: "male" })}</span>
                <span>Female: {intl.html("gender.select.html", { gender: "female" })}</span>
                <span>Other: {intl.html("gender.select.html", { gender: "other" })}</span>
              </div>
            </section>

            {/* Selectordinal */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Selectordinal:</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('ordinal.test', { place: 1/2/3/4 })`}
              </pre>
              <div className="font-medium flex gap-4 flex-wrap">
                {[1, 2, 3, 4, 11, 12, 13, 21, 22, 23].map((n) => (
                  <span key={n}>{intl.html("ordinal.test", { place: n })}</span>
                ))}
              </div>
            </section>

            {/* Number Format */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Number Format (currency):</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('number.test', { amount: 1234.56 })`}
              </pre>
              <div className="font-medium">{intl.html("number.test", { amount: 1234.56 })}</div>
            </section>

            {/* Date Format */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Date Format:</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('date.test', { date: new Date() })`}
              </pre>
              <div className="font-medium">{intl.html("date.test", { date: new Date() })}</div>
            </section>

            {/* Time Format */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Time Format:</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('time.test', { time: new Date() })`}
              </pre>
              <div className="font-medium">{intl.html("time.test", { time: new Date() })}</div>
            </section>

            {/* Complex ICU with HTML */}
            <section className="p-3 bg-muted rounded">
              <p className="text-sm text-muted-foreground mb-1">Complex ICU with HTML:</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('complex.icu.html', { name: 'Alice', numPhotos: ${photoCount}, gender: 'female' })`}
              </pre>
              <div className="font-medium [&_mark]:bg-yellow-200 [&_mark]:px-1">
                {intl.html("complex.icu.html", { name: "Alice", numPhotos: photoCount, gender: "female" })}
              </div>
            </section>

            {/* ICU with React Component */}
            <section className="p-3 bg-muted rounded border-2 border-primary">
              <p className="text-sm text-muted-foreground mb-1">ICU with React Component:</p>
              <pre className="text-xs bg-background p-2 rounded mb-2 overflow-x-auto">
                {`intl.html('icu.with.component', { numPhotos: ${photoCount}, button: <MyButton /> })`}
              </pre>
              <div className="font-medium flex items-center gap-2">
                {intl.html("icu.with.component", { numPhotos: photoCount, button: <MyButton /> })}
              </div>
            </section>
          </div>
        </div>

        {/* Basic Features */}
        <div className="space-y-6">
          <section className="p-4 border rounded-lg border-primary">
            <h2 className="text-xl font-semibold mb-2">React Component Interpolation</h2>
            <p className="text-muted-foreground mb-2">Key: react.component.test</p>
            <pre className="text-xs bg-muted p-2 rounded mb-2 overflow-x-auto">
              {`intl.html('react.component.test', {
  button: <MyButton />,
  link: <MyLink />
})`}
            </pre>
            <div className="p-2 bg-muted rounded flex items-center gap-1 flex-wrap">
              {intl.html("react.component.test", {
                button: <MyButton />,
                link: <MyLink />,
              })}
            </div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Complex HTML with React Component</h2>
            <p className="text-muted-foreground mb-2">Key: complex.test</p>
            <pre className="text-xs bg-muted p-2 rounded mb-2 overflow-x-auto">
              {`intl.html('complex.test', {
  linkText: <MyButton />,
  emphasis: 'important'
})`}
            </pre>
            <div className="p-2 bg-muted rounded flex items-center gap-1 flex-wrap">
              {intl.html("complex.test", {
                linkText: <MyButton />,
                emphasis: "important",
              })}
            </div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Basic HTML</h2>
            <p className="text-muted-foreground mb-2">Key: app.key</p>
            <div className="p-2 bg-muted rounded">{intl.html("app.key")}</div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">formatMessage (String Output)</h2>
            <p className="text-muted-foreground mb-2">Returns plain string instead of React element</p>
            <pre className="text-xs bg-muted p-2 rounded mb-2 overflow-x-auto">
              {`intl.formatMessage('photos.plural', { numPhotos: ${photoCount} })`}
            </pre>
            <div className="p-2 bg-muted rounded font-mono text-sm">
              {intl.formatMessage("photos.plural", { numPhotos: photoCount })}
            </div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Variable Interpolation</h2>
            <p className="text-muted-foreground mb-2">Key: test1</p>
            <div className="p-2 bg-muted rounded">{intl.html("test1", { name: "John" })}</div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">List</h2>
            <p className="text-muted-foreground mb-2">Key: list.test</p>
            <div className="p-2 bg-muted rounded">{intl.html("list.test")}</div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Table</h2>
            <p className="text-muted-foreground mb-2">Key: table.test</p>
            <div className="p-2 bg-muted rounded [&_table]:w-full [&_th]:border [&_th]:p-2 [&_td]:border [&_td]:p-2">
              {intl.html("table.test")}
            </div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Link with Attributes</h2>
            <p className="text-muted-foreground mb-2">Key: link.test</p>
            <div className="p-2 bg-muted rounded [&_a]:text-primary [&_a]:underline">{intl.html("link.test")}</div>
          </section>

          <section className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Semantic HTML</h2>
            <p className="text-muted-foreground mb-2">Key: dynamic.test</p>
            <div className="p-2 bg-muted rounded [&_code]:bg-background [&_code]:px-1 [&_code]:rounded [&_mark]:bg-yellow-200 [&_mark]:px-1">
              {intl.html("dynamic.test")}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  return <IntlDemo />
}
