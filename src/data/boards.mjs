// What each device can do with Gluur. The pages about the hardware and the overview both read this list.
// tested: used on this device, or on one with the same base hardware (the Lite and the Cube). untested: the code is there, but was only tried with simulated parts or on another device.
// missing: Gluur cannot do it on this device. planned: work has begun. absent: the device does not have the part.
export const words = { tested: 'Works', untested: 'Not tested', missing: 'Not supported', planned: 'In development', absent: 'Not present' };
// The stage of a whole device. supported: our images are made for it. development: we work on it, and there is nothing to install yet.
export const stages = { supported: ['Supported', 'tested'], development: ['In development', 'planned'] };
export const features = { video: 'Video', input: 'Keyboard and mouse', drive: 'Virtual drive', power: 'Power and reset buttons', screen: 'Screen on the device', wifi: 'Wi-Fi', network: 'Network settings in the page', updates: 'Updates in the page' };

const usbPi = 'Never tried on a real USB port. Needs a USB number, see below.';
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

export const boards = [
  { slug: 'nanokvm-cube', name: 'NanoKVM Cube', text: 'Small cube for the desk, by Sipeed', stage: 'supported', can: {
    video: ['tested', '1920 × 1080 only'], input: ['tested', 'Needs a USB number, see below'], drive: ['tested', 'CD and disk images, read only'],
    power: ['untested', 'With the ATX adapter board'], screen: ['untested', '128 × 64 pixels'], wifi: ['absent', ''], network: ['untested', 'Tried in a virtual machine'], updates: ['untested', 'Only test versions so far, never tried over the page on a device'] } },
  { slug: 'nanokvm-lite', name: 'NanoKVM Lite', text: 'The Cube without case and display, by Sipeed', stage: 'supported', can: {
    video: ['tested', '1920 × 1080 only. Tested on the Cube'], input: ['tested', 'Needs a USB number, see below. Tested on the Cube'], drive: ['tested', 'CD and disk images, read only. Tested on the Cube'],
    power: ['absent', ''], screen: ['absent', ''], wifi: ['absent', ''], network: ['untested', 'Tried in a virtual machine'], updates: ['untested', 'Only test versions so far, never tried over the page on a device'] } },
  { slug: 'nanokvm-pcie', name: 'NanoKVM PCIe', text: 'Card for inside a computer, by Sipeed', stage: 'supported', can: {
    video: ['tested', '1920 × 1080 only'], input: ['tested', 'Needs a USB number, see below'], drive: ['tested', 'CD and disk images, read only'],
    power: ['untested', 'Straight to the front panel pins'], screen: ['tested', '64 × 32 pixels, with its button'], wifi: ['untested', 'Optional part of the card'], network: ['untested', 'Tried in a virtual machine'], updates: ['untested', 'Only test versions so far, never tried over the page on a device'] } },
  { slug: 'raspberry-pi-4', name: 'Raspberry Pi 4', text: 'With an HDMI HAT or a USB capture stick', stage: 'development', can: {
    video: ['untested', 'The encoder and the page work with test pictures. No HAT or capture stick was tried'], input: ['untested', usbPi], drive: ['untested', usbPi],
    power: ['untested', 'With your own wiring'], screen: ['untested', 'Optional, with your own wiring'], ...pi } },
  { slug: 'pikvm-v3', name: 'PiKVM V3', text: 'HAT for the Raspberry Pi 4, or ready-made', stage: 'development', can: pikvm('128 × 32') },
  { slug: 'pikvm-v4-mini', name: 'PiKVM V4 Mini', text: 'Closed box without a fan', stage: 'development', can: pikvm('128 × 32') },
  { slug: 'pikvm-v4-plus', name: 'PiKVM V4 Plus', text: 'The larger V4, with a fan', stage: 'development', can: pikvm('128 × 64') },
  { slug: 'jetkvm', name: 'JetKVM', text: 'Small box with a touch screen', stage: 'development', can: {
    video: ['planned', 'The kernel driver for the encoder has not run on this device'], input: ['planned', ''], drive: ['planned', ''], power: ['planned', 'With the ATX or DC board of JetKVM'],
    screen: ['planned', '300 × 240 pixels, with colour and touch'], wifi: ['absent', ''], network: ['planned', ''], updates: ['planned', ''] } },
  { slug: 'picokvm', name: 'Luckfox PicoKVM', text: 'Small metal box with a touch screen', stage: 'development', can: {
    video: ['planned', 'The kernel driver for the encoder has not run on this device'], input: ['planned', ''], drive: ['planned', ''], power: ['missing', 'Needs an extra board, which Gluur does not know yet'],
    screen: ['planned', '240 × 240 pixels, with colour and touch'], wifi: ['absent', ''], network: ['planned', ''], updates: ['planned', ''] } },
];
