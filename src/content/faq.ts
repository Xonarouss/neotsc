export interface FaqItem {
  q: string;
  a: string;
}

export const HOME_FAQ: FaqItem[] = [
  {
    q: "What is NeoTSC?",
    a: "NeoTSC is a modern 64-bit Rust game engine that reads your existing Train Simulator Classic routes, ChrisTrains rolling stock, freeware maps, and DLC—adding walkable stations, passenger seating, live 3D CTAs, station-to-station routing, and multiplayer.",
  },
  {
    q: "Do I need Train Simulator Classic to play NeoTSC?",
    a: "Yes. NeoTSC contains no copyrighted game content. It reads your Assets, Content, and .ap archives directly from a licensed Steam Train Simulator Classic installation without modifying your original files.",
  },
  {
    q: "Does NeoTSC support ChrisTrains and freeware routes?",
    a: "Yes. NeoTSC is built with native SERZ (.bin / .GeoPcDx / .TgPcDx) parsing, .ap archive mounting, Tracks.bin station extraction, and Lua 5.0 (.out) script inspection/execution tailored for ChrisTrains and Dutch/international routes.",
  },
  {
    q: "How does Station-to-Station routing work?",
    a: "Instead of using the clunky Scenario Editor, pick any Origin and Destination station from the route's Tracks.bin, enter your train number and destination board, and launch immediately.",
  },
  {
    q: "Can I walk around stations and ride as a passenger?",
    a: "Yes. You can exit the cab, walk around platforms, open and close carriage doors manually, and take a seat inside a passenger carriage.",
  },
  {
    q: "When will public builds be available?",
    a: "Public Windows builds are coming soon. Stay tuned!",
  },
];

export const FAQ: FaqItem[] = [...HOME_FAQ];

