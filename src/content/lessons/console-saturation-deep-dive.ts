import type { LessonDefinition } from '../../types/dsp'

export const consoleSaturationDeepDiveLesson: LessonDefinition = {
    id: 'console-saturation-deep-dive',
    title: 'Console saturáció részletesen',
    shortTitle: 'Console saturation',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A console karakter sokszor finom headroom-játék, enyhe aszimmetria, transformer-jelleg és időfüggő lekerekítés kombinációja.',
    takeaway: 'A console saturator gyakran nem látványosan torzít, hanem kis mértékű, de zeneileg összeadódó színezést ad.',
    formula: 'y[n] = g(f(x[n] / headroom)) + iron + slew',
    beginnerText: [
      'A console vagy desk karakter sokszor nem úgy hallatszik, mint egy direkt torzító, hanem inkább vastagabbnak, összeragasztottabbnak és kevésbé sterilnek érzed.',
      'Ehhez elég lehet egy kis headroom-függő hajlítás, enyhe páros harmonikus komponens és némi időfüggő simítás.',
    ],
    mathText: [
      'A console modellekben gyakran több kicsi effekt együttese dolgozik: lágy telítődés, trafószerű színezés, slew-limit és enyhe aszimmetria.',
      'Ezek külön-külön alig látványosak, együtt mégis markáns mixbus-érzetet adhatnak.',
    ],
    quiz: [
      { prompt: 'Miért fontos a headroom a console modellben?', answer: 'Mert ez szabja meg, milyen hamar kerül a jel a színező tartományba.' },
      { prompt: 'Mit jelent itt a transformer komponens?', answer: 'Egy leegyszerűsített vasas, enyhén dúsító karakterréteget.' },
      { prompt: 'Mi a slew-limit szerepe?', answer: 'Kicsit lekerekíti a gyors változásokat, ezért kevésbé lesz steril a tranziensek érkezése.' },
    ],
    blocks: [{ type: 'console-saturation-advanced' }],
  }
