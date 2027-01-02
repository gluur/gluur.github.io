// What each device can do with Gluur. The pages about the hardware and the overview both read this list.
// tested: it works on this device. The Lite counts as a Cube. untested: the code is there, but was not tried on a device yet.
// missing: Gluur cannot do it on this device. planned: work has begun. absent: the device does not have the part.
export const words = { tested: 'Works', untested: 'Not tested', missing: 'Not supported', planned: 'In development', absent: 'Not present' };
// The stage of a whole device. supported: our images are made for it. development: we work on it. At most there is a package to try.
export const stages = { supported: ['Supported', 'tested'], development: ['In development', 'planned'] };
export const features = { video: 'Video', input: 'Keyboard and mouse', drive: 'Virtual drive', power: 'Power and reset buttons', screen: 'Screen on the device', wifi: 'Wi-Fi', network: 'Network settings in the page', updates: 'Updates in the page' };

const usbPi = 'Needs a line in config.txt, see below';
const pi = {
  wifi: ['untested', 'Set it up in Raspberry Pi OS'],
  network: ['missing', 'Use the tools of Raspberry Pi OS'],
  updates: ['missing', 'Install a newer package'],
};
const pikvm = (screen) => ({
  video: ['untested', 'Up to 1920 × 1080 at 30 pictures per second, or 1280 × 720 at 60'],
  input: ['untested', usbPi], drive: ['untested', usbPi],
  power: ['untested', 'Through the ATX port'],
  screen: ['untested', `${screen} pixels. It has no button`],
  ...pi,
});

// `install` says how somebody installs Gluur, for the page /install/, the best way first. card: an image on an SD card. usb: from the browser,
// over USB. package: on top of another system. With nothing in it, the page says that it is not ready. `image` is the name in gluur-NAME-VERSION.img.
// `card` has more to say about the card, for a device whose own system is on a card too: `which` before the download, `put` where it goes in.
// The order of the makers on the page /install/: first the one with supported devices, then by name.
export const makers = ['Sipeed', 'JetKVM', 'Luckfox', 'PiKVM', 'Raspberry Pi'];
export const boards = [
  { slug: 'nanokvm-cube', maker: 'Sipeed', name: 'NanoKVM Cube', text: 'Small cube for the desk, by Sipeed', stage: 'supported', install: ['card'], image: 'nanokvm', can: {
    video: ['tested', 'Up to 1920 × 1080'], input: ['tested', ''], drive: ['tested', 'CD and disk images, read only'],
    power: ['untested', 'With the ATX adapter board'], screen: ['tested', '128 × 64 pixels'], wifi: ['absent', ''], network: ['untested', ''], updates: ['tested', 'Test versions so far'] } },
  { slug: 'nanokvm-lite', maker: 'Sipeed', name: 'NanoKVM Lite', text: 'The Cube without case and screen, by Sipeed', stage: 'supported', install: ['card'], image: 'nanokvm-lite', can: {
    video: ['tested', 'Up to 1920 × 1080'], input: ['tested', ''], drive: ['tested', 'CD and disk images, read only'],
    power: ['absent', ''], screen: ['absent', ''], wifi: ['absent', ''], network: ['untested', ''], updates: ['tested', 'Test versions so far'] } },
  { slug: 'nanokvm-pcie', maker: 'Sipeed', name: 'NanoKVM PCIe', text: 'Card for inside a computer, by Sipeed', stage: 'supported', install: ['card'], image: 'nanokvm', can: {
    video: ['tested', 'Up to 1920 × 1080'], input: ['tested', ''], drive: ['tested', 'CD and disk images, read only'],
    power: ['untested', 'Straight to the front panel pins. The reset button works, and the power button was not tried yet'], screen: ['tested', '64 × 32 pixels, with its button'], wifi: ['untested', 'Optional part of the card'], network: ['untested', ''], updates: ['tested', 'Test versions so far'] } },
  { slug: 'raspberry-pi-4', maker: 'Raspberry Pi', name: 'Raspberry Pi 4', text: 'With an HDMI HAT or a USB capture stick', stage: 'development', install: ['package'], can: {
    video: ['untested', 'The encoder and the page work with test pictures. No HAT or capture stick was tried'], input: ['untested', usbPi], drive: ['untested', usbPi],
    power: ['untested', 'With your own wiring'], screen: ['untested', 'Optional, with your own wiring'], ...pi } },
  { slug: 'pikvm-v3', maker: 'PiKVM', name: 'PiKVM V3', text: 'HAT for the Raspberry Pi 4, or ready-made', stage: 'development', install: ['package'], can: pikvm('128 × 32') },
  { slug: 'pikvm-v4-mini', maker: 'PiKVM', name: 'PiKVM V4 Mini', text: 'Closed box without a fan', stage: 'development', install: ['package'], can: pikvm('128 × 32') },
  { slug: 'pikvm-v4-plus', maker: 'PiKVM', name: 'PiKVM V4 Plus', text: 'The larger V4, with a fan', stage: 'development', install: ['package'], can: pikvm('128 × 64') },
  { slug: 'jetkvm', maker: 'JetKVM', name: 'JetKVM', text: 'Small box with a touch screen', stage: 'development', install: ['card'], image: 'jetkvm',
    card: { which: 'This is for the JetKVM with a card slot. The original model has no slot, and Gluur is not ready for it yet. Use a new card, and keep the one from your JetKVM: the original system is on it.',
      put: 'Take the power away, take the old card out of the slot on the right side, and put the new one in. With the old card, the original system starts again.' }, can: {
    video: ['tested', 'Up to 1920 × 1080'], input: ['tested', ''], drive: ['tested', 'CD and disk images, read only'], power: ['planned', 'With the ATX or DC board of JetKVM'],
    screen: ['tested', '280 × 240 pixels, with colour and touch'], wifi: ['absent', ''], network: ['untested', ''], updates: ['untested', ''] } },
  { slug: 'picokvm', maker: 'Luckfox', name: 'Luckfox PicoKVM', text: 'Small metal box with a touch screen', stage: 'development', install: ['usb', 'card'], image: 'luckfox-picokvm', can: {
    video: ['tested', 'Up to 1920 × 1080'], input: ['tested', 'Also in a BIOS'], drive: ['untested', ''], power: ['missing', 'Needs an extra board, which Gluur does not know yet'],
    screen: ['tested', '240 × 240 pixels, with colour and touch'], wifi: ['absent', ''], network: ['untested', ''], updates: ['tested', 'From a file. The button for a new version was not tried yet'] } },
];
