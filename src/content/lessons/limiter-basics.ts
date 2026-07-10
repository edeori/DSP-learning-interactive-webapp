import type { LessonDefinition } from '../../types/dsp'

export const limiterBasicsLesson: LessonDefinition = {
    id: 'limiter-basics',
    title: 'Limiter: csúcsfogás és plafonvédelem',
    shortTitle: 'Limiter',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'A limiter a csúcsokat fogja meg, hogy a jel ne lépjen túl egy plafont.',
    takeaway: 'A limiter és a kompresszor rokonok, de más célra használjuk őket: a limiter inkább a csúcsok kontrollja.',
    beginnerText: [
      'A limiter célja, hogy a jel ne menjen egy adott ceiling fölé.',
      'Masteringben ez kulcseszköz, mert a transziensek kordában tarthatók vele anélkül, hogy minden feltétlenül lapossá válna.',
    ],
    mathText: [
      'A limiter sokszor nagyon nagy ratio-jú, gyors dinamikai szabályozásként fogható fel.',
    ],
    quiz: [
      { prompt: 'Mi a limiter célja?', answer: 'A plafon fölé menő csúcsok megfogása.' },
      { prompt: 'Miben más a kompresszortól?', answer: 'Erősebben csúcsorientált és gyakran szélsőségesebb szabályozást végez.' },
      { prompt: 'Hol fontos ez különösen?', answer: 'Masteringben és végszint-kezelésben.' },
    ],
    blocks: [{ type: 'limiter-advanced' }],
  }
