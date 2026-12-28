/** Colours of Gambit's own theme "dark-blood". */
export const shikiTheme = {
  name: "dark-blood",
  type: "dark" as const,
  colors: { "editor.background": "#121110", "editor.foreground": "#f3efe6" },
  settings: [
    { settings: { foreground: "#f3efe6", background: "#121110" } },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#8f8b84" },
    },
    {
      scope: [
        "keyword",
        "storage",
        "keyword.control",
        "entity.name.tag",
        "markup.heading",
        "punctuation.definition.heading",
      ],
      settings: { foreground: "#ff4258" },
    },
    {
      scope: ["string", "string.unquoted", "constant.other.symbol"],
      settings: { foreground: "#d1bc8c" },
    },
    {
      scope: ["constant.numeric", "constant.language", "variable.language"],
      settings: { foreground: "#9ccb7e" },
    },
    {
      scope: ["entity.name.function", "support.function"],
      settings: { foreground: "#ffffff", fontStyle: "bold" },
    },
    {
      scope: ["support.type.property-name", "variable.other.property"],
      settings: { foreground: "#f3efe6" },
    },
    {
      scope: ["keyword.operator", "punctuation", "meta.brace"],
      settings: { foreground: "#a8a39a" },
    },
  ],
}
