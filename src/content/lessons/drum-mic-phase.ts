import type { LessonDefinition } from '../../types/dsp'

export const drumMicPhaseLesson: LessonDefinition = {
    id: 'drum-mic-phase',
    title: 'Dob mikrofonozás és fázis',
    shortTitle: 'Dob fázis',
    status: 'ready',
    section: 'Felvétel és forrásanyag',
    summary: 'Pergő top/bottom, overheadek és room mikrofonok: hogyan csúsznak el, és miért lesz ettől vékony vagy punchos a dobhang.',
    takeaway: 'A többmikrofonos dobfelvétel gyakorlatilag élő DSP labor: késések, polaritás, comb filtering és spektrális kioltások mindenhol jelen vannak.',
    beginnerText: [
      'A pergő felső és alsó mikrofonja ugyanazt a hangforrást hallja, de nem ugyanúgy és nem ugyanabban a pillanatban.',
      'Ha ezeket csak vaktában összekevered, könnyen eltűnik az ütés, a test vagy a magas sodronyhang.',
    ],
    mathText: [
      'A top/bottom és close/overhead kapcsolatokban időeltérés és polaritáskülönbség egyszerre van jelen. Ez frekvenciafüggő kioltásokban jelenik meg.',
      'A 3:1 szabály csökkenti a problémát, de nem oldja meg automatikusan.',
    ],
    quiz: [
      { prompt: 'Miért fordítanak sokszor polaritást a bottom snare sávon?', answer: 'Mert a két mikrofon ellentétes irányból érzékeli a membrán mozgását.' },
      { prompt: 'Miért számít pár sample eltolás?', answer: 'Mert már ettől is jelentős spektrális kioltások jelenhetnek meg.' },
      { prompt: 'Mit csinál a 3:1 szabály?', answer: 'Irányt ad arra, hogyan csökkentsd a többmikrofonos áthallás fázisproblémáit.' },
    ],
    blocks: [
      {
        type: 'concept-text',
        payload: {
          title: 'Mit figyelj a modellen?',
          paragraphs: [
            'Próbáld a bottom mikrofon polaritását váltani, majd mozgasd a késést. Figyeld meg, hogy ugyanaz a két jel mennyire más összeget és spektrumot ad.',
            'Kapcsolódó elmélet: {{ref:phase|Fázis}}, {{ref:comb|Comb filtering}}, {{ref:delay|Sample offset}}.',
          ],
        },
      },
      { type: 'drum-phase-advanced' },
    ],
    sources: [
      { label: 'Shure: Recording Drums Part 1', url: 'https://www.shure.com/en-US/insights/recording-drums-part-1-setting-up-and-microphone-technique' },
      { label: 'Shure: Recording Drums Part 5 - Phase Cancellation', url: 'https://www.shure.com/en-US/insights/recording-drums-part-5-phase-cancellation' },
    ],
  }
