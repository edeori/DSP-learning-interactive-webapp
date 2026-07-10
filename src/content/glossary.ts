export type GlossaryEntry = {
  definition: string
  lessonId?: string
  lessonLabel?: string
}

export const glossary: Record<string, GlossaryEntry> = {
  'transfer görbe': {
    definition: 'Bemenet-kimenet leképezés: megmondja, hogy egy adott bemeneti amplitúdóból milyen kimeneti amplitúdó lesz.',
    lessonId: 'waveshaping-and-transfer',
    lessonLabel: 'Transfer görbék',
  },
  gain: {
    definition: 'Szorzó, amivel a jel szintjét növeled vagy csökkented.',
  },
  'unity gain': {
    definition: 'Olyan beállítás, ahol a feldolgozás után a jelszint nagyjából megegyezik a bemeneti szinttel.',
  },
  headroom: {
    definition: 'A rendelkezésre álló hely a torzítás vagy plafon előtt.',
  },
  clipping: {
    definition: 'Amikor a jel csúcsai levágódnak, mert a rendszer már nem tudja arányosan követni őket.',
  },
  harmonikus: {
    definition: 'Az alaphang egész számú többszöröse. Ezek együtt adják a hangszín jelentős részét.',
  },
  'páros harmonikusok': {
    definition: 'A 2., 4., 6. és további páros rendű harmonikus összetevők. Gyakran aszimmetrikus torzításnál erősödnek fel.',
  },
  aszimmetria: {
    definition: 'Amikor a pozitív és negatív félhullám nem ugyanúgy viselkedik. Ettől gyakran páros harmonikusok jelennek meg.',
  },
  bias: {
    definition: 'Munkapont-eltolás vagy DC-jellegű eltolás, amitől a pozitív és negatív félhullám nem ugyanúgy viselkedik.',
    lessonId: 'tube-saturation-deep-dive',
    lessonLabel: 'Tube saturation',
  },
  biasing: {
    definition: 'A bias beállításának folyamata vagy stratégiája: hova teszed a munkapontot, és ezzel mennyire lesz aszimmetrikus a nemlinearitás.',
    lessonId: 'tube-saturation-deep-dive',
    lessonLabel: 'Tube saturation',
  },
  munkapont: {
    definition: 'Az a kiinduló működési állapot, ami körül a fokozat dolgozik. Ha ezt eltolod, a torzítás karaktere is megváltozik.',
  },
  FFT: {
    definition: 'Fast Fourier Transform: gyors algoritmus arra, hogy időtartományból frekvenciatartományba nézzünk át.',
    lessonId: 'time-vs-frequency',
    lessonLabel: 'Idő és frekvencia',
  },
  analyser: {
    definition: 'Spektrumkijelző, ami megmutatja, mely frekvenciák milyen erősen vannak jelen a jelben.',
  },
  oversampling: {
    definition: 'Belső, ideiglenes magasabb sample rate a feldolgozás során, hogy csökkenjen például az aliasing.',
    lessonId: 'aliasing',
    lessonLabel: 'Aliasing',
  },
  aliasing: {
    definition: 'Nyquist fölötti komponensek hibás visszahajlása a hallható tartományba.',
    lessonId: 'aliasing',
    lessonLabel: 'Aliasing',
  },
  Nyquist: {
    definition: 'A mintavételi frekvencia fele. E fölött a rendszer már nem tud új frekvenciákat helyesen reprezentálni.',
    lessonId: 'aliasing',
    lessonLabel: 'Aliasing',
  },
  waveshaping: {
    definition: 'Sample-enkénti amplitúdó-átalakítás valamilyen nemlineáris görbével.',
    lessonId: 'waveshaping-and-transfer',
    lessonLabel: 'Transfer görbék',
  },
  saturator: {
    definition: 'Olyan processzor, amely nemlineáris telítést ad a jelhez. Gyakran harmonikusokat, enyhe kompressziót és karaktert is létrehoz.',
  },
  'head bump': {
    definition: 'Tape modellekben gyakori enyhe mélykiemelés jelleg, a fej és a szalag kölcsönhatásához köthető.',
    lessonId: 'tape-saturation-character',
    lessonLabel: 'Tape karakter',
  },
  'HF loss': {
    definition: 'Nagyfrekvenciás veszteség vagy lekerekítés. Tape és más analóg jellegű modellekben ettől simul a felső tartomány.',
    lessonId: 'tape-saturation-character',
    lessonLabel: 'Tape karakter',
  },
  'pre-emphasis': {
    definition: 'Olyan előkiemelés, amely a nemlinearitás előtt bizonyos frekvenciákat jobban meghajt, hogy később más karakter alakuljon ki.',
    lessonId: 'tape-saturation-character',
    lessonLabel: 'Tape karakter',
  },
  'de-emphasis': {
    definition: 'A pre-emphasis ellentétes párja: a korábban kiemelt tartományt utólag visszarendezi, miközben a nemlinearitás nyomát meghagyja.',
    lessonId: 'tape-saturation-character',
    lessonLabel: 'Tape karakter',
  },
  symmetry: {
    definition: 'Azt írja le, mennyire hasonló vagy eltérő a pozitív és negatív félhullám kezelése.',
    lessonId: 'tube-saturation-deep-dive',
    lessonLabel: 'Tube saturation',
  },
  feedback: {
    definition: 'Visszacsatolás: a kimenet egy részét visszavezeted a bemenet környékére. Ettől simább, kontrolláltabb vagy más dinamikájú lehet a fokozat.',
    lessonId: 'tube-saturation-deep-dive',
    lessonLabel: 'Tube saturation',
  },
  threshold: {
    definition: 'Az a jelszint, amely fölött a kompresszor, limiter vagy egy clipping-jellegű görbe erősebben elkezd dolgozni.',
  },
  softness: {
    definition: 'A küszöb körüli átmenet lágysága. Nagyobb softness esetén kevésbé hirtelen fordul át a görbe klippelésbe.',
    lessonId: 'diode-clipping-deep-dive',
    lessonLabel: 'Diode clipping',
  },
  'dry blend': {
    definition: 'A visszakevert száraz jel aránya. Ezzel részben megőrizhetők a tranziensek és az eredeti attack-érzet.',
    lessonId: 'diode-clipping-deep-dive',
    lessonLabel: 'Diode clipping',
  },
  'DC block': {
    definition: 'Olyan magasvágó vagy DC-szűrő rész, amely eltávolítja az eltolódott középvonalat a jelből.',
    lessonId: 'dc-blocker-basics',
    lessonLabel: 'DC blocker',
  },
  DI: {
    definition: 'Direct Injection vagy Direct Input. Olyan jelút vagy doboz, amely a hangszer jelét közvetlenül, tipikusan balanszolt és felvételbarát formában továbbítja.',
    lessonId: 'di-and-di-box',
    lessonLabel: 'DI és DI box',
  },
  impedance: {
    definition: 'Az áramköri illesztés egyik kulcsfogalma. Hangszereknél és DI-knél azért fontos, mert befolyásolja a jelszintet, zajérzékenységet és hangkaraktert.',
  },
  reamp: {
    definition: 'A korábban rögzített DI jel visszaküldése erősítőre vagy új feldolgozóláncra, hogy később is kísérletezhess a hangzással.',
    lessonId: 'reamp-and-source-choice',
    lessonLabel: 'Reamp workflow',
  },
  IR: {
    definition: 'Impulse Response. Egy rendszer impulzusválaszának mintasora, amivel konvolúcióval modellezhető a rendszer lineáris karaktere, például egy hangsugárzó-láda vagy terem.',
    lessonId: 'ir-cabinet-model',
    lessonLabel: 'IR-ek',
  },
  'impulse response': {
    definition: 'Egy rendszer válasza egy nagyon rövid impulzusra. Ebből lineáris modellként felépíthető a frekvencia- és időkarakter.',
    lessonId: 'ir-cabinet-model',
    lessonLabel: 'IR-ek',
  },
  unbalanced: {
    definition: 'Aszimmetrikus jelvezetés. Rövidebb kábelekhez gyakori, de zajra érzékenyebb, mint a balanszolt megoldások.',
  },
  balanced: {
    definition: 'Balanszolt jelvezetés. Két ellentétes polaritású jel és árnyékolás segítségével jobban ellenáll a külső zajnak hosszabb kábeleken is.',
  },
  EQ: {
    definition: 'Equalizer. Frekvenciasávok szintjét módosító eszköz, amellyel vághatsz vagy emelhetsz adott tartományokat.',
    lessonId: 'eq-basics-and-advanced',
    lessonLabel: 'EQ',
  },
  Q: {
    definition: 'A szűrő sávszélességét jellemző paraméter. Nagy Q keskenyebb, célzottabb beavatkozást jelent.',
  },
  ratio: {
    definition: 'Megmutatja, mennyire fogja vissza a kompresszor a threshold fölötti jelet. Nagyobb ratio erősebb kompressziót jelent.',
  },
  attack: {
    definition: 'Milyen gyorsan reagál a kompresszor vagy detector a hirtelen erősödő jelre.',
  },
  release: {
    definition: 'Milyen gyorsan engedi vissza a rendszer a gain reductiont vagy a lecsengő envelope-ot.',
  },
  resonance: {
    definition: 'Szűrőknél a vágási frekvencia környékének kiemelése. Nagyobb rezonancia karakteresebb csúcsot ad.',
    lessonId: 'filters-and-resonance',
    lessonLabel: 'Szűrők és resonance',
  },
  envelope: {
    definition: 'A jel amplitúdóburka, vagyis a gyors rezgés fölött megfigyelhető lassabb szintváltozás.',
    lessonId: 'envelope-follower',
    lessonLabel: 'Envelope',
  },
  detector: {
    definition: 'A jelből vezérlőinformációt kinyerő rész, például envelope follower vagy csúcsérzékelő.',
    lessonId: 'envelope-follower',
    lessonLabel: 'Envelope',
  },
  lookahead: {
    definition: 'Előrenéző detektálás: a limiter vagy más dinamika-processzor egy kis késleltetéssel előre látja a közelgő csúcsot.',
    lessonId: 'limiter-basics',
    lessonLabel: 'Limiter',
  },
  ceiling: {
    definition: 'Az a plafon, amely fölé a limiter vagy clipper nem engedi a jelet.',
    lessonId: 'clipper-basics',
    lessonLabel: 'Clipper',
  },
  limiter: {
    definition: 'Dinamikaprocesszor, amely a csúcsokat fogja meg, hogy a jel ne menjen egy adott plafon fölé.',
    lessonId: 'limiter-basics',
    lessonLabel: 'Limiter',
  },
  clipper: {
    definition: 'Olyan nemlineáris eszköz, amely közvetlenül levágja vagy lekerekíti a csúcsokat egy plafon körül.',
    lessonId: 'clipper-basics',
    lessonLabel: 'Clipper',
  },
  overdrive: {
    definition: 'Olyan torzításkarakter, amely jellemzően középtartomány-fókuszált, lágyabb clippinget és hangsúlyos játékérzetet ad.',
    lessonId: 'overdrive-pedal-model',
    lessonLabel: 'Overdrive',
  },
  fuzz: {
    definition: 'Agresszívebb, szélsőségesebb torzításfajta, gyakran gate-szerű lecsengéssel és erős aszimmetriával.',
    lessonId: 'fuzz-model',
    lessonLabel: 'Fuzz',
  },
  sag: {
    definition: 'A tápegység összeroskadásának leegyszerűsített modellezése: nagy tranziens után ideiglenesen csökken a pillanatnyi drive.',
    lessonId: 'guitar-amp-modeling',
    lessonLabel: 'Gitár amp modellek',
  },
  transformer: {
    definition: 'Trafószerű színezés vagy coupling-jelleg. Gyakran enyhe aszimmetriát, lekerekítést és dúsabb alaptónust társítanak hozzá.',
    lessonId: 'console-saturation-deep-dive',
    lessonLabel: 'Console saturation',
  },
  'slew limit': {
    definition: 'A gyors változások sebességének korlátozása. Ettől a tranziensélek kevésbé élesek, kicsit simább karakter jön létre.',
    lessonId: 'console-saturation-deep-dive',
    lessonLabel: 'Console saturation',
  },
  programfüggő: {
    definition: 'A feldolgozás nem csak az aktuális sample-től, hanem a jel alakulásától, burkától vagy előzményétől is függ.',
  },
  'phase alignment': {
    definition: 'Több hasonló jel idő- és polaritásviszonyainak összeigazítása, hogy kevesebb kioltás és több punch maradjon.',
    lessonId: 'phase',
    lessonLabel: 'Fázis',
  },
  hiszterézis: {
    definition: 'Olyan állapotfüggő viselkedés, ahol a kimenet nem csak a pillanatnyi bemenettől, hanem az előző állapotoktól is függ.',
    lessonId: 'hysteresis-basics',
    lessonLabel: 'Hiszterézis',
  },
  hysteresis: {
    definition: 'Olyan állapotfüggő viselkedés, ahol a kimenet nem csak a pillanatnyi bemenettől, hanem az előző állapotoktól is függ.',
    lessonId: 'hysteresis-basics',
    lessonLabel: 'Hiszterézis',
  },
  'comb filtering': {
    definition: 'Olyan fogazott spektrumminta, amely akkor jelenik meg, amikor egy jel és egy kissé késleltetett másolata összeadódik.',
    lessonId: 'comb',
    lessonLabel: 'Comb',
  },
}
