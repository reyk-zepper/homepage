# Cyberpunk Homepage — zepper.me

## Overview

Persönliche Single Page Application im Cyberpunk-Stil. Rein informativ — keine Call-to-Action, keine Lead-Generierung. Die Seite ist eine digitale Visitenkarte die zeigt wer Reyk ist und wo man ihn findet.

**Zielgruppe:** Jeder der auf zepper.me landet — Recruiter, Kollegen, Tech-Community.
**Ziel:** Wow-Effekt. Awwwards/CSS Design Awards Niveau. Der Tech-Nerd und AI Adoption Manager soll sich widerspiegeln.

---

## Design-Entscheidungen

| Entscheidung | Gewählt | Alternativen verworfen |
|---|---|---|
| Hero-Effekt | 3D Particle Cloud Reveal | Glitch-Terminal, Cyberpunk Cityscape |
| Navigation | Smooth Scroll mit scroll-getriggerten Animationen | Snap Scroll Fullscreen, Horizontales Scrolling |
| Über-Mich Präsentation | Decryption Reveal (Zeichen-für-Zeichen) | Hologram Card, Terminal Log |
| Social Links | Neon Circuit Board mit pulsierenden Leiterbahnen | Floating Orbs, Glitched Portal Cards |
| Hintergrund | Animated Neon Grid Floor (Tron-Style) | Code Rain, Nebula/Particle Field |
| Foto/Avatar | Kein Foto — rein typografisch/grafisch | Stylized Avatar, Foto mit Effekten |
| Sound | Optional mit Toggle (default: aus) | Kein Sound |
| 3D/Animation Engine | Three.js (React Three Fiber) | Canvas 2D + CSS, OGL Hybrid |

---

## Sektionen

### 1. Hero — Particle Cloud Reveal

- Schwarzer Screen mit perspektivischem Neon-Grid-Floor
- Tausende Neonpink/Neongelb-Partikel formieren sich zu "ZEPPER" in kantiger Cyberpunk-Typografie (2-3 Sekunden)
- Partikel vibrieren leicht, "leben" — sind nie ganz still
- Mausinteraktion: Partikel weichen aus und finden zurück zur Formation
- Untertitel faded ein: "AI Adoption Manager" mit Neon-Glow
- Scroll-Indikator (animierter Chevron/pulsierender Dot)
- Sound-Toggle in der Ecke (Wellen-Icon, default: off)
- Grid im Hintergrund: durchgehend animiert mit leichten Wellen

### 2. Über Mich — Decryption Reveal

- Scroll-getriggerter Decryption-Effekt: zufällige Zeichen → echter Text
- Zeichen locken sich von links nach rechts ein, Zeile für Zeile
- Geschwindigkeit gekoppelt an Scroll-Position (~1.5s pro Absatz bei normalem Scroll)
- Inhalt: 3-4 Sätze — wer Reyk ist, was er als AI Adoption Manager tut, was ihn antreibt
- Typografie: Monospaced (JetBrains Mono)
- Dekoration: animierter "Data Stream" neben dem Text (vertikale Neon-Linien)
- Grid-Hintergrund reagiert auf Scroll (leichter Perspektivwechsel)

### 3. Social Links — Neon Circuit Board

- Animierte Leiterbahnen zeichnen sich beim Reinscrolling ins Bild
- Drei Knotenpunkte: GitHub, LinkedIn, YouTube
- Jeder Node: leuchtender Kreis mit Icon, pulsierender Glow-Ring
- Leiterbahnen pulsieren rhythmisch in Neonpink/Neongelb
- Hover-Effekt: intensiverer Glow, hellere Leiterbahnen, Tooltip mit Handle, Glitch-Flicker
- Klick öffnet Link in neuem Tab
- Sound bei Hover (wenn aktiviert): elektronisches "Ping"
- Footer: "zepper.me" dezent unterhalb, optional E-Mail

---

## Technische Architektur

### Stack

| Technologie | Zweck | Lizenz |
|---|---|---|
| Next.js (Static Export) | Framework, SSG, Routing | MIT |
| React Three Fiber + drei | 3D-Szene, Particles, Grid | MIT |
| Framer Motion | Scroll-Animationen, Transitions | MIT |
| Tailwind CSS | Styling, Dark Mode | MIT |
| Howler.js | Sound-Effekte | MIT |

### Hosting

- Static Export (`output: 'export'`) — reines HTML/CSS/JS
- Hostbar auf eigenem Server mit nginx/Apache/Caddy
- Kein Node.js auf dem Server nötig
- Domain: zepper.me

### Schriftarten

- **Headlines:** Orbitron oder Rajdhani (geometrisch, cyberpunk)
- **Body/Code:** JetBrains Mono (monospaced)

### Farbpalette

```
Background:     #0a0a0a   (fast-schwarz)
Neonpink:       #ff2d6b   (primärer Akzent)
Neongelb:       #f5e642   (sekundärer Akzent)
Grid/Tiefe:     #1a1a2e   (dunkles Blau-Violett)
Text:           #e0e0e0   (helles Grau)
```

### Performance-Strategie

- Particle-Count: ~3000 Desktop, ~1000 Mobile
- Grid-Komplexität skaliert nach Device-Performance
- Lazy Loading für Sound-Assets
- Kein SSR — reine Client-Side SPA
- Static Export für minimale Hosting-Anforderungen

### Dateistruktur

```
src/
├── app/
│   ├── layout.js
│   └── page.js
├── components/
│   ├── Hero.jsx
│   ├── About.jsx
│   ├── SocialLinks.jsx
│   ├── GridBackground.jsx
│   ├── SoundToggle.jsx
│   └── ScrollIndicator.jsx
├── three/
│   ├── ParticleCloud.jsx
│   └── NeonGrid.jsx
├── hooks/
│   ├── useScrollProgress.js
│   ├── useDecryptionEffect.js
│   └── useSoundManager.js
└── public/
    └── sounds/
        ├── ambient.mp3
        └── hover-ping.mp3
```

---

## Offene Punkte

- [ ] Genauer Bio-Text (3-4 Sätze)
- [ ] Social-Media Handles / URLs für GitHub, LinkedIn, YouTube
- [ ] E-Mail-Adresse auf der Seite ja/nein?
- [ ] Sound-Assets beschaffen (Ambient-Drone, Hover-Ping)
- [ ] Favicon / Open Graph Bild
- [ ] Exakte Headline-Font Entscheidung (Orbitron vs Rajdhani)
