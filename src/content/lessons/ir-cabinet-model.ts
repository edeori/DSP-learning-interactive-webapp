import type { LessonDefinition } from '../../types/dsp'

export const irCabinetModelLesson: LessonDefinition = {
    id: 'ir-cabinet-model',
    title: 'Példa: IR-ek és ládaszimuláció',
    shortTitle: 'IR-ek',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Mit csinál egy IR valójában, és miért más a cabinet IR, mint egy nemlineáris saturator vagy amp szakasz.',
    takeaway: 'Az IR lineáris eszköz: karaktert ad, de nem generál új harmonikusokat. Ezért gyakran torzítás vagy amp szakasz után kerül a láncba.',
    formula: 'y[n] = Σ h[k] x[n-k]',
    beginnerText: [
      'Az IR tulajdonképpen egy lenyomat arról, hogyan válaszol egy rendszer egy nagyon rövid impulzusra.',
      'Gitárnál sokszor a hangfal + mikrofon + pozíció karakterét töltöd be IR-ként, és ezzel kapsz kész cabinet hangzást.',
    ],
    mathText: [
      'Az IR-alapú feldolgozás konvolúció. Ha maga a rendszer lineáris és időinvariáns közelítésben értelmezhető, akkor ez nagyon jól használható modellezésre.',
      'A hangsugárzó-láda és mikrofon együtt sokszor remekül megfogható ilyen módon, míg a torzító szakasz nem.',
    ],
    quiz: [
      { prompt: 'Mit csinál az IR?', answer: 'A meglévő spektrumot és időbeli lecsengést formálja egy lineáris lenyomat alapján.' },
      { prompt: 'Generál-e új harmonikusokat?', answer: 'Nem, önmagában lineáris folyamatként nem.' },
      { prompt: 'Miért gyakori amp sim végén?', answer: 'Mert jól modellezi a cab + mic karaktert a nemlineáris erősítőszakasz után.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit figyelj az interaktív IR modellen?',
          paragraphs: [
            'Bal oldalt az impulzusválasz rövid mintasora látszik. Ez határozza meg, hogyan “színezi” át a száraz jelet a rendszer.',
            'A kimeneti spektrumban azt keresd, mely sávokat tolja előtérbe vagy fogja vissza az adott cabinet típus. Kapcsolódó fejezet: {{ref:fft-intuition|FFT intuíció}}.',
          ],
        },
      },
      { type: 'ir-cabinet-advanced' },
    ],
    sources: [
      { label: 'DAFX archive', url: 'https://www.dafx.de/paper-archive/' },
    ],
  }
