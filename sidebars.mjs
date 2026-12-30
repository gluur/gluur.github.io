export default {
  docs: [
    { type: 'category', label: 'Getting started', collapsed: false, items: ['index', 'getting-started/setting-up'] },
    { type: 'category', label: 'Supported hardware', collapsed: false, link: { type: 'doc', id: 'hardware/index' }, items: ['hardware/nanokvm-cube', 'hardware/nanokvm-lite', 'hardware/nanokvm-pcie', { type: 'category', label: 'In development', collapsed: false, items: ['hardware/raspberry-pi-4', 'hardware/pikvm-v3', 'hardware/pikvm-v4-mini', 'hardware/pikvm-v4-plus', 'hardware/jetkvm', 'hardware/picokvm'] }] },
    { type: 'category', label: 'Using a computer', items: ['using/screen-keyboard-mouse', 'using/power', 'using/virtual-drive', 'using/device-screen'] },
    { type: 'category', label: 'Managing a device', items: ['managing/users', 'managing/login', 'managing/network', 'managing/certificate', 'managing/acme', 'managing/clock', 'managing/ssh', 'managing/updates', 'managing/sd-card', 'managing/ai-agents', 'managing/settings-file', 'managing/factory-reset'] },
    'troubleshooting',
    { type: 'category', label: 'About the project', items: ['project/open-video', 'project/status', 'project/source-code', 'project/adding-a-device'] },
  ],
};
