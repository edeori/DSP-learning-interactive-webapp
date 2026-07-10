import type { LessonDefinition } from '../../types/dsp'

export const fftIntuitionLesson: LessonDefinition = {
    id: 'fft-intuition',
    title: 'FFT intuíció és analyser olvasás',
    shortTitle: 'FFT intuíció',
    status: 'ready',
    section: 'Analízis és nézetek',
    summary: 'Mit látsz valójában egy analyseren, és hogyan olvasd a csúcsokat, zajt, harmonikus sorokat?',
    takeaway: 'Az analyser nem varázslat: a time-domain jel egy másik nézetét látod, bin-ekre bontva.',
    formula: 'X[k] = Σ x[n] e^(-j 2πkn/N)',
    beginnerText: ['A spektrum ábra nem a hang helyett van, hanem annak egy másik térképe. A vízszintes tengelyen a frekvencia, a függőlegesen az energia vagy amplitúdó látszik.', 'Az egyes csúcsok többnyire valamilyen konkrét komponenshez tartoznak: alaphanghoz, {{term:harmonikus}}hoz, zajhoz vagy rezonanciához. Ha kell, nézd meg a {{ref:harmonics|Harmónikusok}} leckét is.'],
    mathText: ['Az FFT diszkrét bin-eket ad, ezért a csúcsok nem mindig egyetlen vékony vonalban jelennek meg. Ablakozás, felbontás és mintahossz is számít.', 'A valódi analyser-élményt sűrűbb line-spectrum jellegű rajzzal közelítjük.'],
    quiz: [
      { prompt: 'Mit jelent egy magas csúcs az analyseren?', answer: 'Azt, hogy azon a frekvencián erős komponens van jelen.' },
      { prompt: 'Miért nem mindig egyetlen binben áll meg a jel?', answer: 'Mert a mintahossz és az ablakozás szétterítheti az energiát.' },
      { prompt: 'Mit látsz harmonikus hangnál?', answer: 'Sorban ismétlődő csúcsokat az alaphang többszörösein.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Hogyan olvasd az FFT ábrát?',
          paragraphs: [
            'A bal oldali time-domain jel azt mutatja, hogyan változik az amplitúdó az időben. A jobb oldali {{term:FFT}} vagy {{term:analyser}} azt, milyen frekvenciákból áll össze ugyanez a jel.',
            'Ha például egy tiszta szinuszt nézel, egy domináns csúcsot vársz. Ha torzítod, akkor az alaphang mellett új csúcsok jelennek meg rendszeres mintában.',
            'A csatolt referencia jellegéhez hasonlóan a sűrű, vékony spektrumvonalak jobban emlékeztetnek valós analyserre, mint a ritka oszlopok.',
          ],
        },
      },
      { type: 'time-vs-frequency' },
    ],
    sources: [
      { label: 'DAFX proceedings archive', url: 'https://www.dafx.de/paper-archive/' },
    ],
  }
