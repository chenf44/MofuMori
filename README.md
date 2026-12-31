# MofuMori

Little friends living on your desktop.

<p align="center"><img src="docs/hello.gif" width="420" alt="Pip and Mimi quarrel, make up with a small heart and hug"></p>

**Pip** is a sleepy yellow star with a tiny planet. **Mimi** carries a strawberry bag and wears a daisy between her leafy ears. Leave them alone for a bit and they might start a tiny argument. They always make up.

[Download for macOS · 0.3.0](https://github.com/chenf44/MofuMori/raw/main/downloads/PipMimi-0.3.0-Mac.zip) · [中文使用说明](docs/README.zh-CN.md)

## Getting started

1. Unzip the download. If an older pet is running, right-click it and choose **退出桌宠**.
2. Move **PipMimi.app** into a folder you can write to, such as your personal Applications folder.
3. Double-click to launch. You can also pin it to your Dock.

The app targets macOS 12 and later. It uses the built-in JavaScript for Automation runtime and AppKit. No additional runtime is required. This preview is unsigned and unnotarized. macOS may block it. Review the source and only open files you trust. The packaging and interaction tests run with simulated Mac interfaces. This version has not been verified on a physical Mac.

## Playing with them

| Gesture | What happens |
| --- | --- |
| Click either friend | Get a different reaction from each |
| Double-click | Jump together |
| Hold for about 0.6 seconds and release | Fall asleep. Click to wake up |
| Drag | Move your friends, then watch them land |
| Right-click or Control-click | Choose expressions, play scenes, change size or switch characters |

The menus are in Chinese. Try **双人互动 → 拌嘴又和好** for the scene above. **回到待机** clears pinned expressions. Switch **自动互动** or **眼睛跟随鼠标** off for a quieter desktop.

## Updates

Download and unzip a newer version in a separate folder. Right-click the pet, choose **更新…**, select the new app and confirm. The updater checks the version and bundled checksums, saves the current app beside the installation and requests a restart. Checksums detect damaged files but cannot verify the publisher. Updates are local and require no network access from the pet.

## Build from source

Use Node.js 20+ to build and test from the repository root.

```sh
node scripts/build.cjs
node scripts/test.cjs
node scripts/update-test.cjs
```

The build writes **PipMimi.app**. The tests simulate Cocoa and use a temporary copy for the installer, including a failed-launch rollback. Generating optional preview frames or rebuilding the icon requires `@napi-rs/canvas`. The bundled icon and all 34 runtime sprites are included.

The plush artwork was made with AI assistance. See [assets](assets) for the character poses and turnaround sheets, [src](src) for animation and interaction logic, and [mac](mac) for the launcher and updater.
