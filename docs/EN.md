# Project Mars

[Play in English](https://xiaoxiaodelaozi.github.io/project-mars-port07/play.html?v=073d3670c36c&lang=en) · [Windows x64](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-Windows-x64.zip) · [All downloads](https://github.com/xiaoxiaodelaozi/project-mars/releases) · [中文](../README.md)

The first rocket has room for one passenger. As the operator of Launch Pad 07, you have to get 8.2 billion people to Mars. Drive a rover, drill for ore, forge engine parts, bring stranded families to a convoy, guide flights into orbit and build a working settlement.

<img src="../release/localized/en/screenshots/02-drive.jpg" alt="First-person rover exploration on Mars" width="800">

## First flight

Select the untimed campaign. Press H to face your next objective, hold W to walk and press E to interact. Hold Space to complete calibration. F1 explains the current step. After liftoff, Y locks onto salvage and Space collects it. M opens the rover. On a phone, follow the highlighted touch controls. All four languages share the same simulation and save format.

Use Settings to export your save before moving to another browser or device. The portable Windows package requires a writable drive other than C. The standard package uses the Windows user profile. Neither Windows build has a publisher signature.

## Source and artwork

Clone this repository or download the [complete source archive](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-source.zip). In a dedicated PowerShell session on a non-C drive, run the following commands with Node.js 22.

```powershell
. .\scripts\ProjectDrive.ps1
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd start
```

Visit [localhost](http://127.0.0.1:4173/play.html). The web bundle includes all game assets and does not need a server-side game engine. For deployment, unpack the [web edition](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-web.zip) on a static host.

The repository contains the source, gameplay assets, localization tables, tests, desktop wrapper, recorded sounds, approved Mandarin voices, screenshots, artwork and trailer production scripts. Large files are distributed through GitHub Releases. [The media index](素材索引.md) lists the production materials and credits. The [localized trailer package](https://github.com/xiaoxiaodelaozi/project-mars/releases/download/v1.4.1/Project-Mars-Localized-media.zip) includes English, Japanese and Traditional Chinese gameplay footage and subtitles with the same pre-generated Mandarin dialogue. The game itself uses text, environmental audio and sound effects.

See [third-party notices](../THIRD-PARTY.md) for source credits. The Steam kit is a preparation bundle. No Steam publication or review is implied.
