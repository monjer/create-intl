export const messages: Record<"en" | "zh", Record<string, string>> = {
  en: {
    // Basic HTML
    "app.key": "Hello, this is <strong>HTML</strong> content with <em>formatting</em>",

    // Variable interpolation
    test1: "Hello, <strong>{name}</strong>! Welcome to our site.",

    // Complex HTML with variables
    "complex.test": 'Visit <a href="#" class="link">{linkText}</a> for more info. This is <em>{emphasis}</em>!',

    // React component with complex ICU
    "react.component.test": "Click the {button} or visit the {link} to continue.",

    // List HTML
    "list.test": "<ul><li>First item</li><li>Second item</li><li>Third item</li></ul>",

    // Table HTML
    "table.test":
      "<table><thead><tr><th>Name</th><th>Age</th></tr></thead><tbody><tr><td>Alice</td><td>25</td></tr><tr><td>Bob</td><td>30</td></tr></tbody></table>",

    // Link with attributes
    "link.test": 'Check out <a href="https://example.com" target="_blank">this link</a> for more details.',

    // Semantic HTML
    "dynamic.test":
      "Use <code>intl.html()</code> to render HTML content. It is <mark>safe</mark> and supports <strong>all HTML tags</strong>.",

    // ICU Plural format
    "photos.plural":
      "{numPhotos, plural, =0 {You have no photos.} =1 {You have one photo.} other {You have # photos.}}",

    // ICU Plural with HTML
    "photos.plural.html":
      "{numPhotos, plural, =0 {You have <mark>no</mark> photos.} =1 {You have <strong>one</strong> photo.} other {You have <strong>#</strong> photos.}}",

    // ICU Select format with HTML
    "gender.select.html":
      "{gender, select, male {<strong>He</strong> liked this} female {<strong>She</strong> liked this} other {<strong>They</strong> liked this}}",

    // ICU Selectordinal format
    "ordinal.test": "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",

    // Complex ICU with HTML
    "complex.icu.html":
      "{gender, select, male {<em>{name}</em> updated <strong>his</strong> profile} female {<em>{name}</em> updated <strong>her</strong> profile} other {<em>{name}</em> updated <strong>their</strong> profile}} and added {numPhotos, plural, =0 {<mark>no new photos</mark>} =1 {<mark>1 new photo</mark>} other {<mark># new photos</mark>}}.",

    // ICU with React Component
    "icu.with.component":
      "{numPhotos, plural, =0 {No photos yet. {button}} =1 {One photo uploaded. {button}} other {# photos uploaded. {button}}}",

    // Number format
    "number.test": "Total amount: {amount, number, ::currency/USD}",

    // Date format
    "date.test": "Published on: {date, date, long}",

    // Time format
    "time.test": "Updated at: {time, time, short}",
  },
  zh: {
    // Basic HTML
    "app.key": "你好，这是 <strong>HTML</strong> 内容，包含 <em>格式化</em>",

    // Variable interpolation
    test1: "你好，<strong>{name}</strong>！欢迎来到我们的网站。",

    // Complex HTML with variables
    "complex.test": '访问 <a href="#" class="link">{linkText}</a> 获取更多信息。这是 <em>{emphasis}</em>！',

    // React component with complex ICU
    "react.component.test": "点击 {button} 或访问 {link} 以继续。",

    // List HTML
    "list.test": "<ul><li>第一项</li><li>第二项</li><li>第三项</li></ul>",

    // Table HTML
    "table.test":
      "<table><thead><tr><th>姓名</th><th>年龄</th></tr></thead><tbody><tr><td>小明</td><td>25</td></tr><tr><td>小红</td><td>30</td></tr></tbody></table>",

    // Link with attributes
    "link.test": '查看 <a href="https://example.com" target="_blank">这个链接</a> 获取更多详情。',

    // Semantic HTML
    "dynamic.test":
      "使用 <code>intl.html()</code> 来渲染 HTML 内容。它是 <mark>安全的</mark> 并且支持 <strong>所有 HTML 标签</strong>。",

    // ICU Plural format (Chinese doesn't have plural forms, but we still use 'other')
    "photos.plural": "{numPhotos, plural, =0 {您没有照片。} =1 {您有一张照片。} other {您有 # 张照片。}}",

    // ICU Plural with HTML
    "photos.plural.html":
      "{numPhotos, plural, =0 {您<mark>没有</mark>照片。} =1 {您有<strong>一</strong>张照片。} other {您有 <strong>#</strong> 张照片。}}",

    // ICU Select format with HTML
    "gender.select.html":
      "{gender, select, male {<strong>他</strong>喜欢了这个} female {<strong>她</strong>喜欢了这个} other {<strong>TA</strong>喜欢了这个}}",

    // ICU Selectordinal format (Chinese ordinals are simpler)
    "ordinal.test": "第 {place} 名",

    // Complex ICU with HTML
    "complex.icu.html":
      "{gender, select, male {<em>{name}</em> 更新了<strong>他的</strong>个人资料} female {<em>{name}</em> 更新了<strong>她的</strong>个人资料} other {<em>{name}</em> 更新了<strong>TA的</strong>个人资料}}，并添加了 {numPhotos, plural, =0 {<mark>没有新照片</mark>} =1 {<mark>1 张新照片</mark>} other {<mark># 张新照片</mark>}}。",

    // ICU with React Component
    "icu.with.component":
      "{numPhotos, plural, =0 {还没有照片。{button}} =1 {已上传一张照片。{button}} other {已上传 # 张照片。{button}}}",

    // Number format
    "number.test": "总金额：{amount, number, ::currency/CNY}",

    // Date format
    "date.test": "发布于：{date, date, long}",

    // Time format
    "time.test": "更新于：{time, time, short}",
  },
}
