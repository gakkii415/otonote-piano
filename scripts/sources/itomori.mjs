// noeli's complete two-page piano solo score, 67 bars, A major, 3/4, q=143.
// https://www.scribd.com/document/706634815/Itomori-High-School
// Literal staff transcription: no voice reduction, octave folding or quantizing.
// token = pitches joined by + : notated duration in quarter-note beats.
// r = rest; ! = staccato; ~ = tie forward. Grace notes are specified separately.
// Unmeasured rit./accel./fermatas are not given invented timing values.
export const measures = [
 // 1–7
 ['C#5!:1 E4!:1 A4!:1', 'A3!:1 r:2'],
 ['A4+E5:1 G4:.5 A4:.5 G4!:1', 'G3:2 r:1'],
 ['A4+C#5:1 F#4:.5 D5:.5 C#5:.5 B4:.5', 'F#3:2 r:1'],
 ['F4+A4:1 F4:1 A4:.5 B4:.5', 'F3:2 r:1'],
 ['A4+C#5!:1 E4+A4:.5 E5:.5 A4!:1', 'A3!:1 r:2'],
 ['A4+E5:1 G4:.5 A4:.5 G4!:1', 'G3:2 r:1'],
 ['A4+C#5:2 F#4!:1', 'F#3:2 r:1'],
 // 8–14. Tied quarter + eighth chords are encoded as one dotted quarter.
 ['F4+A4+B4:1.5 F4:.5 A4:.5 B4:.5', 'F3:2 r:1'],
 ['C#5!:1 E5!:1 A5!:1', 'A2!:1 A3!:1 E4!:1'],
 ['A4+E5!:1 B4!:1 G4:1', 'G2!:1 E3!:1 E4!:1'],
 ['A4+C#5:2 F#4:1', 'F#2!:1 F#3:.5 A3:.5 F#3:1'],
 ['F4+A4+B4:1.5 F4:.5 A4:.5 B4:.5', 'F2!:1 A3!:1 F3!:1'],
 ['A4+C#5!:1 A4:.5 E5:.5 A4!:1', 'A2!:1 A3!:1 E4!:1'],
 ['A4+E5:1 D5:.5 A4:.5 D5!:1', 'G2!:1 E3!:1 E4!:1'],
 // 15–21
 ['A4+C#5:1 F#4:.5 C#5:.5 F#4!:1', 'F#2!:1 F#3!:1 r:1'],
 ['F4+A4+B4:1 F4!:1 A4!:1', 'F2!:1 A3:.5 F3:.5 A3:1'],
 ['A4+E5:1 E4:.5 A4:.5 E4:.5 E4:.5', 'E2:1 E3:1 A3:1'],
 ['A4+E5:1 E4:.5 E5:.5 A4:.5 E4:.5', 'E2:1 E3:1 A3:1'],
 ['A4+E5:1 E4:.5 E5:.5 A4:.5 E4:.5', 'E2:1 E3:1 A3:1'],
 ['G#4+B4:3', 'E3+B3:3'],
 ['r:.5 A4+E5:.5 A4:.5 B4:.5 C#5:.5 A4:.5', 'D3:1 D4:1 D4:1'],
 // 22–28
 ['D5:1 C#5:.5 B4:.5 A4:1', 'E3:1 E4:1 E4:1'],
 ['C#4+Ab4:1 A4:1 B4:1', 'F3:1 F4:1 F4:1'],
 ['A4+C#5:3', 'F#3:1 F#4:1 F#4:1'],
 ['r:.5 E5:.5 A4:.5 B4:.5 C#5:.5 A4:.5', 'D3:1 D4:1 D4:1'],
 ['D5:1 C#5:.5 B4:.5 A4:1', 'E3:1 E4:1 E4:1'],
 ['G#4:1 A4:1 B4:.5 C#5:.5', 'F3:1 F4:1 F4:1'],
 ['A4:3', 'F#3:1 F#4:1 F#4:1'],
 // 29–36
 ['r:.5 A4+E5:.5 A4:.5 B4:.5 C#5:.5 A4:.5', 'D3:1 D4:1 D4:1'],
 ['A4+D5:1 C#5:.5 B4:.5 A4:1', 'E3:1 E4:1 E4:1'],
 ['F4+Ab4:1 A4:1 B4:1', 'F3:1 F4:1 F4:1'],
 ['C#5:.5 A4:.5 B4:.5 G#4:.5 A4:.5 E4:.5', 'F#3:3'],
 ['A4!:1 E4:.5 A4:.5 r:.5 E4:.5', 'D#3!:1 r:2'],
 ['A4!:1 E4:.5 A4:.5 r:.5 E4:.5', 'D3!:1 r:2'],
 ['A4:1 E4:1 A4:1', 'D3:2 r:1'],
 ['A4:1 E4:1 A4:1', 'D3:2 r:1'],
 // 37–42. Keep every sixteenth in the cross-bar run.
 ['B4:1 E4:1 A4:1', 'E3:3~'],
 ['B4:1 E4:1 E4:.25 G#4:.25 B4:.25 D5:.25', 'E3:2 r:1'],
 ['E5:.25 G#5:.25 B5:.5 r:2', 'r:3'],
 ['r:2 B5:.25 G#5:.25 E5:.25 D5:.25', 'r:3'],
 ['B4:.25 G#4:.25 E4:.5 r:2', 'r:3'],
 ['C#5!:1 E4!:1 A4!:1', 'A3!:1 r:2'],
 // 43–49
 ['A4+E5:1 G4:.5 A4:.5 G4!:1', 'G3:2 r:1'],
 ['A4+C#5:1 F#4:.5 D5:.5 C#5:.5 B4:.5', 'F#3:2 r:1'],
 ['F4+A4:1 F4:1 A4:.5 B4:.5', 'F3:2 r:1'],
 ['A4+C#5!:1 E4+A4:.5 E5:.5 A4!:1', 'A3!:1 r:2'],
 ['A4+E5:1 G4:.5 A4:.5 G4!:1', 'G3:2 r:1'],
 ['A4+C#5:2 F#4!:1', 'F#3:2 r:1'],
 ['F4+A4+B4:1.5 F4:.5 A4:.5 B4:.5', 'F3:2 r:1'],
 // 50–56
 ['C#5!:1 E5!:1 A5!:1', 'A2!:1 A3!:1 E4!:1'],
 ['A4+E5!:1 B4!:1 G4:1', 'G2!:1 E3!:1 E4!:1'],
 ['A4+C#5:2 F#4:1', 'F#2!:1 F#3:.5 A3:.5 F#3:1'],
 ['F4+A4+B4:1.5 F4:.5 A4:.5 B4:.5', 'F2!:1 A3!:1 F3!:1'],
 ['A4+C#5!:1 A4:.5 E5:.5 A4!:1', 'A2!:1 A3!:1 E4!:1'],
 ['A4+E5:1 D5:.5 A4:.5 D5!:1', 'G2!:1 E3!:1 E4!:1'],
 ['A4+C#5:1 F#4:.5 C#5:.5 F#4!:1', 'F#2!:1 F#3!:1 r:1'],
 // 57–63
 ['F4+A4+B4:1 F4:1 A4:1', 'F2+F3:2 r:1'],
 ['E4+A4:1 E4:.5 E5:.5 r:.5 E4:.5', 'E3!:1 r:2'],
 ['E4+A4:1 E4:.5 E5:.5 r:1', 'E3!:1 r:2'],
 ['E4+A4:1 E4:.5 E5:.5 r:1', 'E3!:1 r:2'],
 ['A4:1 E4:.5 G#4+B4:.5 r:.5 E4:.5', 'E3!:1 r:2'],
 ['A4:1 E5:.5 E4:.5 r:1', 'E3!:1 r:2'],
 ['A4:1 E5:.5 E4:.5 r:1', 'E3!:1 r:2'],
 // 64–67. Cross-staff triplets retain the written pitches and hand.
 ['E4+A4:1 E5:1/3 D5:1/3 B4:1/3 G#4:1/3 E4:1/3 B3:1/3', 'E2+E3:1 r:2'],
 ['r:3', 'G#3:1/3 E3:1/3 E3:1/3~ E3:2~'],
 ['r:3', 'E3:3~'],
 ['r:3', 'E3:3']
];
// Grace-note durations are an explicit playback interpretation (1/16 beat each),
// not a change to the notated metre. The first main note begins 1/8 beat later.
export const graceNotes = [{bar:1,pitches:['E4','A4']},{bar:42,pitches:['E4','A4']}];
export const pedalBars = [17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,35,36,37,38,39,40,41,64,65,66,67];
