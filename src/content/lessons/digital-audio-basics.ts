import type { LessonDefinition } from '../../types/dsp'

export const digitalAudioBasicsLesson: LessonDefinition = {
    id: 'digital-audio-basics',
    title: 'Digitális hang alapjai',
    shortTitle: 'Digitális hang',
    status: 'ready',
    section: 'Alapozás',
    summary: 'Az analóg hullámból sample-sorozat lesz, és a sample rate határozza meg a sűrűséget.',
    takeaway: 'Pluginben a buffer nem folytonos görbe, hanem diszkrét sample-ek tömbje, amit blokkosan dolgozol fel.',
    formula: 'x[n] = x_a(n / F_s)',
    beginnerText: ['A számítógép nem folytonos vonalat tárol, hanem egymás utáni mintákat. Ezekből rakja össze a hullámot.', 'Ha kevés a minta másodpercenként, a hullám csak durván követhető. Ha sok, sokkal pontosabb lesz a digitális reprezentáció.'],
    mathText: ['A folytonos időjelből diszkrét idejű jel lesz mintavételezéssel. A minták időpontja `n / Fs`.', 'Az audio engine minden blokkban sample-vektorokat ad tovább, ezért a DSP algoritmusok alapegysége a sample és a buffer.'],
    quiz: [
      { prompt: 'Mit jelent a sample rate?', answer: 'Azt, hogy egy másodperc alatt hány mintát veszünk a jelből.' },
      { prompt: 'Miért fontos a nagyobb sample rate?', answer: 'Sűrűbben követi a hullámot, ezért több magas részlet reprezentálható.' },
      { prompt: 'Miben tárolod ezt JUCE-ben?', answer: 'Tipikusan `AudioBuffer<float>` vagy hasonló sample-bufferben.' },
    ],
    blocks: [{ type: 'digital-audio-basics' }],
  }
