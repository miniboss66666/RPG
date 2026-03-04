## Packages
phaser | High-performance 2D game framework required for the game implementation
lucide-react | Already installed but confirming for UI icons

## Notes
The Phaser instance is managed inside a React `useEffect` and cleaned up on unmount.
Game state (score, time) is managed internally by Phaser and passed to React via an event emitter when the game concludes.
