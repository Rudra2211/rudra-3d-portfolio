import { config } from "../../constants/config";

// Licence notices for every reused part (MIT notices + CC-BY attribution).
const CREDITS: { what: string; who: string; href: string; licence: string }[] = [
  { what: "3D keyboard, keycap sounds, bongo cat, scroll choreography", who: "Naresh Khatri, 3d-portfolio", href: "https://github.com/Naresh-Khatri/3d-portfolio", licence: "MIT" },
  { what: "Page layout, sections, tech balls, Earth & stars canvases", who: "Liron Abutbul (ladunjexa) / Adrian Hajdin, reactjs18-3d-portfolio", href: "https://github.com/ladunjexa/reactjs18-3d-portfolio", licence: "MIT" },
  { what: "Black-hole hero video, encryption section, glow styles", who: "Sanidhya Kumar Verma, space-portfolio", href: "https://github.com/sanidhyy/space-portfolio", licence: "MIT" },
  { what: "Car, props, matcaps and floor colours in the Playground", who: "Bruno Simon, folio-2019", href: "https://github.com/brunosimon/folio-2019", licence: "MIT" },
  { what: "“Gaming Desktop PC” model", who: "Yolala1232 (Sketchfab)", href: "https://sketchfab.com/3d-models/gaming-desktop-pc-d1d8282c9916438091f11aeb28787b66", licence: "CC BY 4.0" },
  { what: "“Stylized planet” model", who: "cmzw (Sketchfab)", href: "https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70", licence: "CC BY 4.0" },
  { what: "Technology icons", who: "Devicon", href: "https://github.com/devicons/devicon", licence: "MIT" },
  { what: "Keyboard renderer", who: "@chibi3d/runtime", href: "https://www.npmjs.com/package/@chibi3d/runtime", licence: "MIT" },
];

const Footer = () => (
  <footer className="bg-black-100/80 relative z-10 px-6 py-10 text-[12px] text-secondary sm:px-16">
    <p className="mb-4 text-[14px] text-white">© {new Date().getFullYear()} {config.html.fullName}</p>
    <p className="mb-2 font-semibold text-white/80">Built from open-source parts:</p>
    <ul className="grid gap-1 md:grid-cols-2">
      {CREDITS.map((c) => (
        <li key={c.href}>
          {c.what}: <a className="underline" href={c.href} target="_blank" rel="noreferrer">{c.who}</a> ({c.licence})
        </li>
      ))}
    </ul>
  </footer>
);

export default Footer;
