import type { LessonDefinition } from '../../types/dsp'

export const ampClassesLesson: LessonDefinition = {
    id: 'amp-classes',
    title: 'Amp class modellek: A, AB, C, D',
    shortTitle: 'Amp classok',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Mit jelent a különböző erősítőosztályok működési logikája, és hogyan kapcsolódik ez a karakterhez és hatásfokhoz.',
    takeaway: 'Az erősítőosztály nem egyszerű hangszínpreset, hanem vezetési és hatásfok-logika, aminek hangkarakter következményei is lehetnek.',
    beginnerText: [
      'A class A, AB, C és D elnevezések alapvetően az erősítő működési módjára utalnak. Gitárnál leginkább A és AB irányból szoktak róla beszélni.',
      'Itt leegyszerűsített, oktatási célú modelleket látsz, hogy össze lehessen hasonlítani a karakterintuíciókat.',
    ],
    mathText: [
      'A valós végfoktopológiák összetettebbek ennél, de pedagógiai szempontból hasznos ugyanarra a bemenetre különböző vezetési jellegű nemlinearitásokat tenni.',
    ],
    quiz: [
      { prompt: 'Miért szerepel itt class C is?', answer: 'Mert szemléltetésre látványos, még ha nem is tipikus hifi vagy gitár végfok audio célra.' },
      { prompt: 'Miért nem pontos circuit sim?', answer: 'Mert itt a működési intuíció a cél, nem egy teljes erősítő pontos másolata.' },
      { prompt: 'Miért érdekes ez pluginfejlesztőként?', answer: 'Mert segít különválasztani a karakterforrást a blokkarchitektúrától.' },
    ],
    blocks: [{ type: 'amp-classes-advanced' }],
  }
