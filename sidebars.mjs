export default {
  docs: [
    { type: 'category', label: 'Getting started', collapsed: false, items: ['index', { type: 'link', label: 'Installing Gluur', href: '/install/' }, 'getting-started/setting-up'] },
    { type: 'category', label: 'Supported hardware', collapsed: false, link: { type: 'doc', id: 'hardware/index' }, items: ['hardware/nanokvm-cube', 'hardware/nanokvm-lite', 'hardware/nanokvm-pcie', { type: 'category', label: 'In development', collapsed: false, items: ['hardware/raspberry-pi-4', 'hardware/pikvm-v3', 'hardware/pikvm-v4-mini', 'hardware/pikvm-v4-plus', 'hardware/jetkvm', 'hardware/picokvm'] }] },
    { type: 'category', label: 'Using a computer', items: ['using/screen-keyboard-mouse', 'using/power', 'using/virtual-drive', 'using/device-screen', 'managing/ai-agents'] },
    { type: 'category', label: 'Managing a device', items: ['managing/login', 'managing/users', 'managing/updates', 'managing/network', 'managing/clock', 'managing/certificate', 'managing/acme'] },
    { type: 'category', label: 'Advanced', items: ['managing/settings-file', 'managing/ssh', 'managing/sd-card', 'managing/factory-reset'] },
    'troubleshooting',
    { type: 'category', label: 'About the project', items: ['project/status', 'project/open-video', 'project/source-code', 'project/adding-a-device'] },
  ],
};
