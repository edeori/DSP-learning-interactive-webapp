import type { LessonDefinition } from '../../types/dsp'

export const levelsAndGainLesson: LessonDefinition = {
    id: 'levels-and-gain',
    title: 'Szint, gain, headroom, clipping',
    shortTitle: 'Szintek',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Mielőtt torzítasz vagy szűrsz, érteni kell, hogy mi az input level, output gain, headroom és clipping.',
    takeaway: 'A DSP lánc viselkedését gyakran nem az algoritmus neve dönti el, hanem az, milyen szinttel hajtod meg.',
    formula: 'y[n] = g * x[n]',
    beginnerText: ['Sok effekt másképp viselkedik halk és hangos bemeneten. Ezért fontos külön fogalom a signal level és a {{term:gain}}.', 'A {{term:headroom}} azt jelenti, mennyi hely marad még a plafonig, mielőtt a jel {{term:clipping}} állapotba kerülne.'],
    mathText: ['A gain lineáris szorzó. A clipping akkor jön, amikor a rendszer reprezentációja vagy a transfer curve lokális meredeksége már nem tud arányosan követni.', 'Headroom hiányában a későbbi blokkok már előre sérült jelet kapnak.'],
    quiz: [
      { prompt: 'Mi a gain?', answer: 'A jelre tett szorzó.' },
      { prompt: 'Mi a headroom?', answer: 'A fennmaradó hely a torzítás vagy plafon előtt.' },
      { prompt: 'Miért fontos az input level?', answer: 'Mert ugyanaz az algoritmus másképp reagál különböző meghajtásra.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Miért fontosak a szintek?',
          paragraphs: [
            'Egy saturator, compressor vagy filter gyakran szintfüggő. Nem elég azt tudni, hogy melyik plugin van a láncban; azt is tudni kell, mennyire hajtod meg.',
            'A clipping nem feltétlenül csak digitális baleset. Sok effekt szándékosan használ kontrollált clippinget vagy szaturációt karakterképzésre.',
          ],
          bullets: [
            'input gain: mennyire hajtod meg az algoritmust',
            'output gain: mennyire állítod vissza a kimeneti szintet',
            'headroom: mennyi hely van még a plafonig',
            'unity gain: amikor a kimenet szintje nagyjából megegyezik a bemenettel',
          ],
        },
      },
    ],
  }
