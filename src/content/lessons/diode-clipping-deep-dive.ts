import type { LessonDefinition } from '../../types/dsp'

export const diodeClippingDeepDiveLesson: LessonDefinition = {
    id: 'diode-clipping-deep-dive',
    title: 'Diode clipping részletesen',
    shortTitle: 'Diode clipping',
    status: 'ready',
    section: 'Nemlineáris feldolgozás',
    summary: 'A diódás torzításnál nem csak a plafon számít: küszöb, átmeneti lágyság, keverés és DC-kezelés is fontos.',
    takeaway: 'A diódás clipping karaktere nagyban azon múlik, milyen hirtelen lép vezetésbe a görbe, és mit csinálsz a mellékhatásokkal.',
    formula: 'y = mix(x, clip(x; threshold, softness))',
    beginnerText: [
      'A diode jelleg általában keményebbnek hat, mint a csöves szaturáció, de a valós érzetet a küszöb és az átmenet lágysága erősen befolyásolja.',
      'Sok pedál karaktere részben abból jön, hogy mennyi tiszta jel marad meg, és hogyan takarítják a torzítás körüli DC-eltolódást.',
    ],
    mathText: [
      'A puszta hard clip helyett gyakori a küszöb körüli simított átmenet, ami jobban közelíti a fokozatos vezetésérzetet.',
      'A dry/wet vagy párhuzamos keverés visszahozhat tranzienseket, a DC blocking pedig stabilabb középvonalat adhat a későbbi fokozatoknak.',
    ],
    quiz: [
      { prompt: 'Mit jelent itt a threshold?', answer: 'Azt a szintet, ahol a diódás jellegű görbe érdemben elkezd hajlani.' },
      { prompt: 'Mit csinál a softness?', answer: 'Az átmenet meredekségét szabja meg a lineáris és klippelt szakasz között.' },
      { prompt: 'Miért kellhet DC block?', answer: 'Mert a torzítás és bias mellékhatásaként eltolódhat a jel középvonala.' },
    ],
    blocks: [{ type: 'diode-clipping-advanced' }],
  }
