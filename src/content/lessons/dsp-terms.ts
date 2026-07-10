import type { LessonDefinition } from '../../types/dsp'

export const dspTermsLesson: LessonDefinition = {
    id: 'dsp-terms',
    title: 'DSP alapszótár és mentális modell',
    shortTitle: 'Alapszótár',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Azok az alapfogalmak, amelyekre az egész tananyag épül: jel, sample, amplitúdó, frekvencia, gain, harmonikus, bias, transfer görbe.',
    takeaway: 'Ha a szókészlet nincs rendben, a plugin DSP-ről szóló magyarázatok fele félreérthető marad.',
    beginnerText: ['Ez a fejezet nem effektről szól, hanem a közös nyelvről. Itt rakjuk helyre a legalapabb fogalmakat.', 'Ha valamire ráböksz így: {{term:transfer görbe}}, kapsz gyors szómagyarázatot. Innen tovább ugorhatsz például a {{ref:waveshaping-and-transfer|transfer görbék}} fejezethez is.'],
    mathText: ['A későbbi algoritmusok ugyanazokból az építőkockákból állnak össze: diszkrét idejű jel, amplitúdó-transzformáció, frekvenciakomponensek és nemlineáris leképezések.', 'Itt még inkább fogalmi definíciók vannak, hogy a későbbi képleteknek legyen stabil jelentése.'],
    quiz: [
      { prompt: 'Mi az amplitúdó?', answer: 'A jel aktuális kilengése vagy szintje.' },
      { prompt: 'Mi a gain?', answer: 'Szorzó, amivel a jel szintjét módosítod.' },
      { prompt: 'Mi a transfer görbe?', answer: 'Az a függvény, ami megmondja, egy bemeneti szintből milyen kimeneti szint lesz.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'A legfontosabb fogalmak',
          paragraphs: [
            'A jel egyszerűen egy időben változó mennyiség. Audio pluginben ez tipikusan sample-enként tárolt amplitúdóértékek sorozata.',
            'Az amplitúdó azt mondja meg, hogy egy adott pillanatban mekkora a jel kilengése. A gain ezzel szemben nem maga a jel, hanem egy szorzó, amivel a jelet növeled vagy csökkented.',
            'A frekvencia azt írja le, milyen gyorsan ismétlődik valami. Ha egy jel sokféle frekvenciából áll, akkor összetettebb hangszínt hallasz.',
          ],
          bullets: [
            'sample: egyetlen diszkrét mintaérték',
            'buffer: sok sample együtt, tipikusan egy feldolgozási blokk',
            'harmonikus: az alaphang egész számú többszöröse',
            'bias: szándékos DC-szerű eltolás vagy munkapont-eltolás',
          ],
        },
      },
      {
        type: 'concept-text',
        payload: {
          title: 'Mi az a transfer görbe?',
          paragraphs: [
            'A {{term:transfer görbe}} egy bemenet-kimenet térkép. A vízszintes tengelyen a bemenet, a függőleges tengelyen a kimenet van.',
            'Ha a görbe egyenes, akkor lineáris rendszerről beszélünk: a bemenet kétszerese a kimeneten is kétszeres lesz. Ha a görbe hajlik, törik vagy lekerekít, akkor nemlineáris feldolgozás történik.',
            'Torzítás, szaturáció, kompresszió egy része mind értelmezhető úgy, mint valamilyen transfer görbe alakítás. Ezért annyira alapfogalom pluginfejlesztésben. Részletesebben: {{ref:waveshaping-and-transfer|Waveshaping és transfer görbék}}.',
          ],
          bullets: [
            'egyenes görbe -> tiszta gain',
            'lekerekedő görbe -> lágy szaturáció',
            'letört plafon -> kemény clipping',
            'eltolt görbe -> aszimmetria, páros harmonikusok',
          ],
        },
      },
    ],
    sources: [
      { label: 'DAFX könyv áttekintés', url: 'https://www.mathworks.com/academia/books/dafx-zolzer.html' },
    ],
  }
