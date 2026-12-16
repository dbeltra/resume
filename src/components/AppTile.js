import React from "react";
import BrowserIcon from "../assets/icons/apps/browser.png";
import CodeIcon from "../assets/icons/apps/code.svg";
import TerminalIcon from "../assets/icons/apps/terminal.png";
import AdobeIcon from "../assets/icons/apps/adobe.png";
import MailIcon from "../assets/icons/apps/mail.png";
import ClaudeIcon from "../assets/icons/apps/claude.png";
import CaseIcon from "../assets/icons/apps/case.png";
import SpotifyIcon from "../assets/icons/apps/spotify.png"; // Spotify brand asset
import BugsIcon from "../assets/icons/apps/bugs.svg"; // drawn for the site
import PixelIcon from "../assets/icons/apps/pixel.svg"; // drawn for the site

// App icons: Flaticon, free licence with attribution (see the credit link).
// Every app sits on the same rounded-square tile, like macOS/iOS.
// `img` sizes the artwork inside the tile so they all look equally big
// (the source PNGs have different padding and shapes).
export const APPS = {
  browser: { icon: BrowserIcon, tile: "bg-white", img: "h-[84%] w-[84%]" },
  code: { icon: CodeIcon, tile: "", img: "h-full w-full" }, // ponytail: SVG, full-bleed, no margin to crop
  term: {
    icon: TerminalIcon,
    tile: "bg-black",
    img: "h-[105%] w-[105%] max-w-none",
  },
  claude: { icon: ClaudeIcon, tile: "bg-[#faf9f5]", img: "h-[100%] w-[100%]" },
  spotify: { icon: SpotifyIcon, tile: "bg-black", img: "h-[72%] w-[72%]" },
  pdf: { icon: AdobeIcon, tile: "", img: "h-[102%] w-[102%] max-w-none" },
  // the briefcase on the Projects wall's warm white
  projects: {
    icon: CaseIcon,
    tile: "bg-[linear-gradient(155deg,#5fc4c0,#2a8f8f_55%,#17666b)]",
    img: "h-[78%] w-[78%]",
  },
  mail: { icon: MailIcon, tile: "bg-white", img: "h-[76%] w-[76%]" },
  // the bug bounty: a magnifier over a bug, on the specimen case's cream
  bugs: {
    icon: BugsIcon,
    tile: "bg-[linear-gradient(155deg,#fbf5e8,#eadcbd_55%,#d4bd8e)]",
    img: "h-[94%] w-[94%]",
  },
  // the daily game, in its Swiss print look: a red square on its guides
  pixel: {
    icon: PixelIcon,
    tile: "bg-[#f2efe8]",
    img: "h-[92%] w-[92%]",
  },
};

// size: tailwind classes for the tile box, e.g. "h-12 w-12 rounded-[11px]"
const AppTile = ({
  app,
  size,
  tile = "",
  icon,
  emoji,
  img = "h-[70%] w-[70%]",
}) => {
  const a = APPS[app] || { icon, tile, img };
  return (
    <span
      className={`flex flex-none items-center justify-center overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.25),inset_0_0_0_0.5px_rgba(0,0,0,0.12)] ${size} ${a.tile}`}
    >
      {emoji || a.emoji ? (
        <span aria-hidden="true" className="text-[34px] leading-none">
          {emoji || a.emoji}
        </span>
      ) : (
        <img src={a.icon} alt="" className={`object-contain ${a.img}`} />
      )}
    </span>
  );
};

export default AppTile;
