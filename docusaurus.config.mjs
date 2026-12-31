// @ts-check
import { themes } from 'prism-react-renderer';
import { boards } from './src/data/boards.mjs';

// One page for each device below /install/.
const flasher = () => ({
  name: 'flasher',
  contentLoaded: ({ actions }) => boards.forEach(({ slug }) => actions.addRoute({ path: `/install/${slug}/`, component: '@site/src/flasher/Device.js', exact: true, slug })),
});

/** @type {import('@docusaurus/types').Config} */
export default {
  title: 'Gluur',
  tagline: 'See and control a computer from your browser',
  favicon: 'img/icon-small.svg',
  url: 'https://gluur.github.io',
  baseUrl: '/',
  organizationName: 'gluur',
  projectName: 'gluur.github.io',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw', onBrokenMarkdownImages: 'throw' } },
  i18n: { defaultLocale: 'en', locales: ['en'] },
  presets: [
    ['classic', {
      docs: { sidebarPath: './sidebars.mjs', editUrl: 'https://github.com/gluur/gluur.github.io/edit/main/', exclude: ['**/_*.mdx'] },
      blog: false,
      theme: { customCss: './src/css/gluur.css' },
    }],
  ],
  plugins: [flasher],
  themes: [['@easyops-cn/docusaurus-search-local', { hashed: true, indexBlog: false, highlightSearchTermsOnTargetPage: true, explicitSearchResultPath: true }]],
  themeConfig: {
    colorMode: { defaultMode: 'dark', respectPrefersColorScheme: false },
    navbar: {
      logo: { alt: 'Gluur', src: 'img/wordmark-white.svg', width: 85, height: 36 },
      items: [
        { to: '/docs/', activeBaseRegex: '^/docs/(?!hardware)', position: 'left', label: 'Documentation' },
        { to: '/docs/hardware/', position: 'left', label: 'Supported hardware' },
        { to: '/install/', position: 'left', label: 'Install' },
        { href: 'https://github.com/gluur', position: 'right', label: 'GitHub' },
      ],
    },
    footer: {
      links: [
        { title: 'Documentation', items: [{ label: 'Getting started', to: '/docs/' }, { label: 'Supported hardware', to: '/docs/hardware/' }, { label: 'Updates', to: '/updates/' }, { label: 'Troubleshooting', to: '/docs/troubleshooting/' }] },
        { title: 'Project', items: [{ label: 'Open video stack', to: '/docs/project/open-video/' }, { label: 'Status', to: '/docs/project/status/' }, { label: 'Source code', to: '/docs/project/source-code/' }, { label: 'GitHub', href: 'https://github.com/gluur' }] },
      ],
      copyright: 'Gluur is an independent project. The makers of the devices named here did not make it and do not support it.',
    },
    prism: { theme: themes.github, darkTheme: themes.vsDark, additionalLanguages: ['bash', 'toml', 'ini'] },
    docs: { sidebar: { hideable: false, autoCollapseCategories: false } },
  },
};
