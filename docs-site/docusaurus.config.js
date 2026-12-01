/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "NeoTSC Documentation",
  tagline: "Player, server, and creator guides for NeoTSC — the 64-bit Rust engine for Train Simulator Classic.",
  url: "https://docs.neotsc.com",
  baseUrl: "/",
  favicon: "img/neotsc-icon.png",
  organizationName: "Xonarous-Inc",
  projectName: "NeoTSC",
  trailingSlash: true,
  onBrokenLinks: "throw",
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "throw",
      onBrokenMarkdownImages: "throw",
    },
  },
  presets: [
    [
      "classic",
      {
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.js",
        },
        blog: false,
        pages: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      },
    ],
  ],
  plugins: [
    [
      "@cmfcmf/docusaurus-search-local",
      {
        indexBlog: false,
        language: "en",
        indexDocSidebarParentCategories: 2,
      },
    ],
  ],
  themeConfig: {
    colorMode: {
      defaultMode: "dark",
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: "NeoTSC Docs",
      logo: {
        alt: "NeoTSC",
        src: "img/neotsc-icon.png",
      },
      items: [
        { type: "search", position: "right" },
        {
          href: "https://neotsc.com/",
          label: "neotsc.com",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "NeoTSC",
          items: [
            { label: "Website", href: "https://neotsc.com/" },
            { label: "Download", href: "https://neotsc.com/download/" },
            { label: "FAQ", href: "https://neotsc.com/faq/" },
          ],
        },
        {
          title: "Documentation",
          items: [
            { label: "Player guide", to: "/player/user-guide/" },
            { label: "Compatibility", to: "/compatibility/" },
            { label: "Contributing", to: "/contributing/" },
            { label: "Dedicated server", to: "/server/" },
          ],
        },
        {
          title: "Xonarous Inc",
          items: [
            { label: "xonarous.nl", href: "https://xonarous.nl" },
            { label: "Buy me a beer", href: "https://buymeacoffee.com/xonarous" },
            { label: "Telemetry privacy", href: "https://neotsc.com/privacy/telemetry/" },
          ],
        },
      ],
      copyright:
        "NeoTSC is an independent project, not affiliated with Dovetail Games or Train Simulator Classic. A legal Train Simulator Classic installation is required to play.",
    },
    prism: {
      additionalLanguages: ["bash", "powershell", "json", "lua"],
    },
  },
};

module.exports = config;
