# Street Siege

A third-person / first-person zombie wave shooter that runs in the browser (Three.js).
The hero, guns and neighborhood were modeled in Blender.

**Play:** https://dejey.github.io/street-siege/

- Waves from day into night, 8 zombie types (walkers, runners, crawlers, spitters, bloaters, riot zombies, brutes, the TANK)
- Pistol, shotgun, assault rifle, machete (slices weak zombies in half), grenades, gun shop between waves
- Sprint, crouch, slide, wall hops, wall runs, mantling onto cars
- Low / Medium / High / Ultra graphics, FPS counter on ` or F3
- Works on phones: touch joystick, drag to look, on-screen buttons (play in landscape)

## Co-op multiplayer

Multiplayer needs the small game server, so it works when you run the game yourself:

```
npm install
node server.js
```

Then open the address it prints. Friends on the same Wi-Fi open the LAN address it shows and join the same room code.
