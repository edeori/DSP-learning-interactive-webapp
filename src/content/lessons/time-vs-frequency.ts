import type { LessonDefinition } from '../../types/dsp'

export const timeVsFrequencyLesson: LessonDefinition = {
    id: 'time-vs-frequency',
    title: 'Időtartomány vs frekvenciatartomány',
    shortTitle: 'Idő vs freki',
    status: 'ready',
    section: 'Analízis és nézetek',
    summary: 'Ugyanazt a jelet megnézheted hullámformaként vagy összetevő frekvenciák halmazaként.',
    takeaway: 'EQ, analyser, FFT, torzítás és szűrés mind könnyebben érthető, ha fejben gyorsan tudsz váltani az idő- és frekvenciatartomány között.',
    formula: 'FFT(x[n]) -> X[k]',
    beginnerText: ['Az időtartomány azt mutatja, hogyan mozog a jel az időben. A frekvenciatartomány azt, miből áll össze.', 'Most már valódi FFT-ből rajzoljuk a spektrumot, nem előre megadott oszlopokból.'],
    mathText: ['A diszkrét spektrum komponensei bin-ekhez kötődnek. A nézet közvetlenül FFT kimenetből készül Hann ablakkal.', 'A különböző hullámformák eltérő harmonikus készletet adnak, ezért ennyire más a spektrális ujjlenyomatuk.'],
    quiz: [
      { prompt: 'Mit mutat az időtartomány?', answer: 'A jel amplitúdóját az idő függvényében.' },
      { prompt: 'Mit mutat a frekvenciatartomány?', answer: 'Hogy milyen frekvencia-összetevők alkotják a jelet.' },
      { prompt: 'Miért hasznos ez pluginfejlesztésnél?', answer: 'Mert szűrők, EQ-k, torzítók és analyserek viselkedése így válik átláthatóvá.' },
    ],
    blocks: [{ type: 'time-vs-frequency' }],
  }
