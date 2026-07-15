export type Question = {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
};

export const questions: Question[] = [
  {
    id: 1,
    text: "Was kommt als nächstes in der Reihe: 2, 4, 8, 16, ___?",
    options: ["24", "32", "20", "64"],
    correctAnswer: 1,
  },
  {
    id: 2,
    text: "Ein Zug fährt 120 km in 2 Stunden. Wie schnell ist er?",
    options: ["120 km/h", "60 km/h", "240 km/h", "80 km/h"],
    correctAnswer: 1,
  },
  {
    id: 3,
    text: "Welches Wort passt nicht: Hund, Katze, Vogel, Tisch?",
    options: ["Hund", "Katze", "Vogel", "Tisch"],
    correctAnswer: 3,
  },
  {
    id: 4,
    text: "Wenn 3 Äpfel 90 Cent kosten, was kosten 7 Äpfel?",
    options: ["2,10 €", "1,80 €", "2,70 €", "2,40 €"],
    correctAnswer: 0,
  },
  {
    id: 5,
    text: "Was ist 15% von 200?",
    options: ["15", "25", "30", "45"],
    correctAnswer: 2,
  },
  {
    id: 6,
    text: "Welche Zahl fehlt: 1, 4, 9, 16, ___, 36?",
    options: ["20", "24", "25", "30"],
    correctAnswer: 2,
  },
  {
    id: 7,
    text: "BUCH verhält sich zu LESEN wie MESSER zu ___?",
    options: ["Gabel", "Schneiden", "Brot", "Kochen"],
    correctAnswer: 1,
  },
  {
    id: 8,
    text: "Ein Quadrat hat Seiten von 5 cm. Was ist der Umfang?",
    options: ["10 cm", "15 cm", "20 cm", "25 cm"],
    correctAnswer: 2,
  },
  {
    id: 9,
    text: "Wenn alle Blüten Pflanzen sind und einige Pflanzen giftig sind, dann...",
    options: ["Sind alle Blüten giftig", "Einige Blüten könnten giftig sein", "Keine Blüten sind giftig", "Alle Pflanzen haben Blüten"],
    correctAnswer: 1,
  },
  {
    id: 10,
    text: "Was ist die nächste Zahl: 3, 6, 12, 24, ___?",
    options: ["30", "36", "48", "72"],
    correctAnswer: 2,
  },
  {
    id: 11,
    text: "Welches ist das schwerste: Kilogramm Gold, Kilogramm Federn, Kilogramm Wasser?",
    options: ["Kilogramm Gold", "Kilogramm Federn", "Kilogramm Wasser", "Alle gleich schwer"],
    correctAnswer: 3,
  },
  {
    id: 12,
    text: "Ein Rechteck ist 8m lang und 3m breit. Fläche?",
    options: ["11 m²", "22 m²", "24 m²", "30 m²"],
    correctAnswer: 2,
  },
  {
    id: 13,
    text: "WARM ist zu KALT wie TAG ist zu ___?",
    options: ["Sonne", "Licht", "Nacht", "Dunkel"],
    correctAnswer: 2,
  },
  {
    id: 14,
    text: "Was kommt als nächstes: A, C, E, G, ___?",
    options: ["H", "I", "J", "K"],
    correctAnswer: 1,
  },
  {
    id: 15,
    text: "Wie viele Monate haben 28 Tage?",
    options: ["1", "2", "6", "Alle (12 Monate)"],
    correctAnswer: 3,
  },
  {
    id: 16,
    text: "Was ist 7² − 5²?",
    options: ["2", "4", "12", "24"],
    correctAnswer: 3,
  },
  {
    id: 17,
    text: "Welches Wort ist das Gegenteil von 'sparsam'?",
    options: ["Geizig", "Verschwenderisch", "Reich", "Arm"],
    correctAnswer: 1,
  },
  {
    id: 18,
    text: "Ein Dreieck hat Winkel von 60° und 80°. Der dritte Winkel?",
    options: ["20°", "40°", "60°", "80°"],
    correctAnswer: 1,
  },
  {
    id: 19,
    text: "Was ist die Hälfte von 3/4?",
    options: ["1/4", "3/8", "1.5/4", "3/2"],
    correctAnswer: 1,
  },
  {
    id: 20,
    text: "REGEN verhält sich zu REGENSCHIRM wie SONNE zu ___?",
    options: ["Hitze", "Tag", "Sonnenbrille", "Strand"],
    correctAnswer: 2,
  },
];