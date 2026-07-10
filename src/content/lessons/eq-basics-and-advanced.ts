import type { LessonDefinition } from '../../types/dsp'

export const eqBasicsAndAdvancedLesson: LessonDefinition = {
    id: 'eq-basics-and-advanced',
    title: 'EQ: vágás, emelés, Q és makeup',
    shortTitle: 'EQ',
    status: 'ready',
    section: 'Példák és modellek',
    summary: 'Mit csinál egy EQ, mi a különbség vágás és emelés között, és miért tűnhet hasznosnak néha vágás után kicsit visszaemelni a szintet.',
    takeaway: 'Az EQ nem csak “fényesít” vagy “mélyít”: helyet csinál, maszkot bont le, és a hangerő-érzetet is befolyásolja.',
    formula: 'y[n] = H(z) x[n]',
    beginnerText: [
      'Az {{term:EQ}} különböző frekvenciasávok szintjét változtatja. Ezzel kiemelhetsz fontos részeket vagy visszafoghatsz zavaró tartományokat.',
      'Sokszor vágás után a jel tisztább, de halkabbnak tűnik, ezért érdemes kicsit visszaemelni az össz-szintet és úgy összehasonlítani.',
    ],
    mathText: [
      'A szűrőátvitel alakja, a középfrekvencia és a {{term:Q}} együtt szabja meg, hol és milyen szélesen avatkozol be. A hangerő-érzet miatt az A/B összehasonlításnál a makeup gain fontos lehet.',
    ],
    quiz: [
      { prompt: 'Mi a Q?', answer: 'A sávszélességet leíró paraméter, nagyobb értéknél keskenyebb a beavatkozás.' },
      { prompt: 'Miért hasznos a cut with makeup?', answer: 'Mert tisztább jel mellett nem csap be annyira a pusztán halkabb hangerő.' },
      { prompt: 'Miért nem ugyanaz a boost és a cut?', answer: 'Mert más maszkolási és hangerő-érzeti hatásuk lehet.' },
    ],
    blocks: [{ type: 'eq-advanced' }],
  }
