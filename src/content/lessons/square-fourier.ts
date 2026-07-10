import type { LessonDefinition } from '../../types/dsp'

export const squareFourierLesson: LessonDefinition = {
    id: 'square-fourier',
    title: 'Négyszögjel Fourier-közelítése',
    shortTitle: 'Fourier',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Véges számú páratlan harmonikusból közelítünk egy éles hullámformát.',
    takeaway: 'A spektrális összetevők összeadása közvetlenül alakítja a hullámformát, ezért ennyire fontos a frekvenciatartományi gondolkodás.',
    formula: 'square(x) ≈ 4/π * (sin(x) + sin(3x)/3 + sin(5x)/5 + ...)',
    beginnerText: ['A négyszögjel nem egyetlen szinusz, hanem sok páratlan harmonikus összege.', 'A sarkoknál látható túllövés a Gibbs-jelenség: véges sok tagból nem lesz tökéletesen éles törés.'],
    mathText: ['A Fourier-sor itt csak páratlan tagokat tartalmaz, amplitúdójuk `1 / n` szerint csökken.', 'A konvergencia a diszkontinuitásnál lokálisan rosszabb, ezért marad meg a túllövés még sok tag esetén is.'],
    quiz: [
      { prompt: 'Mely harmonikusokból épül a négyszögjel?', answer: 'Páratlan harmonikusokból.' },
      { prompt: 'Miért van túllövés a sarkoknál?', answer: 'Mert véges sok szinuszból nem lehet tökéletesen éles átmenetet csinálni.' },
      { prompt: 'Mit mutat a spektrum alul?', answer: 'Melyik páratlan harmonikus milyen erősen járul hozzá a közelítéshez.' },
    ],
    blocks: [{ type: 'square-fourier' }],
  }
