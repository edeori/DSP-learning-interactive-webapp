export const glossary: Record<string, string> = {
  'transfer görbe':
    'Bemenet-kimenet leképezés: megmondja, hogy egy adott bemeneti amplitúdóból milyen kimeneti amplitúdó lesz.',
  gain:
    'Szorzó, amivel a jel szintjét növeled vagy csökkented.',
  headroom:
    'A rendelkezésre álló hely a torzítás vagy plafon előtt.',
  clipping:
    'Amikor a jel csúcsai levágódnak, mert a rendszer már nem tudja arányosan követni őket.',
  harmonikus:
    'Az alaphang egész számú többszöröse. Ezek együtt adják a hangszín jelentős részét.',
  bias:
    'Munkapont-eltolás vagy DC-jellegű eltolás, amitől a pozitív és negatív félhullám nem ugyanúgy viselkedik.',
  FFT:
    'Fast Fourier Transform: gyors algoritmus arra, hogy időtartományból frekvenciatartományba nézzünk át.',
  analyser:
    'Spektrumkijelző, ami megmutatja, mely frekvenciák milyen erősen vannak jelen a jelben.',
  oversampling:
    'Belső, ideiglenes magasabb sample rate a feldolgozás során, hogy csökkenjen például az aliasing.',
  aliasing:
    'Nyquist fölötti komponensek hibás visszahajlása a hallható tartományba.',
  waveshaping:
    'Sample-enkénti amplitúdó-átalakítás valamilyen nemlineáris görbével.',
  'head bump':
    'Tape modellekben gyakori enyhe mélykiemelés jelleg, a fej és a szalag kölcsönhatásához köthető.',
  DI:
    'Direct Injection vagy Direct Input. Olyan jelút vagy doboz, amely a hangszer jelét közvetlenül, tipikusan balanszolt és felvételbarát formában továbbítja.',
  saturator:
    'Olyan processzor, amely nemlineáris telítést ad a jelhez. Gyakran harmonikusokat, enyhe kompressziót és karaktert is létrehoz.',
  impedance:
    'Az áramköri illesztés egyik kulcsfogalma. Hangszereknél és DI-knél azért fontos, mert befolyásolja a jelszintet, zajérzékenységet és hangkaraktert.',
  reamp:
    'A korábban rögzített DI jel visszaküldése erősítőre vagy új feldolgozóláncra, hogy később is kísérletezhess a hangzással.',
  IR:
    'Impulse Response. Egy rendszer impulzusválaszának mintasora, amivel konvolúcióval modellezhető a rendszer lineáris karaktere, például egy hangsugárzó-láda vagy terem.',
  unbalanced:
    'Aszimmetrikus jelvezetés. Rövidebb kábelekhez gyakori, de zajra érzékenyebb, mint a balanszolt megoldások.',
  balanced:
    'Balanszolt jelvezetés. Két ellentétes polaritású jel és árnyékolás segítségével jobban ellenáll a külső zajnak hosszabb kábeleken is.',
  EQ:
    'Equalizer. Frekvenciasávok szintjét módosító eszköz, amellyel vághatsz vagy emelhetsz adott tartományokat.',
  Q:
    'A szűrő sávszélességét jellemző paraméter. Nagy Q keskenyebb, célzottabb beavatkozást jelent.',
  threshold:
    'Az a jelszint, amely fölött a kompresszor erősebben elkezd dolgozni.',
  ratio:
    'Megmutatja, mennyire fogja vissza a kompresszor a threshold fölötti jelet. Nagyobb ratio erősebb kompressziót jelent.',
  attack:
    'Milyen gyorsan reagál a kompresszor a hirtelen erősödő jelre.',
  release:
    'Milyen gyorsan engedi vissza a kompresszor a gain reductiont, miután a jel visszahalkult.',
  resonance:
    'Szűrőknél a vágási frekvencia környékének kiemelése. Nagyobb rezonancia karakteresebb csúcsot ad.',
  envelope:
    'A jel amplitúdóburka, vagyis a gyors rezgés fölött megfigyelhető lassabb szintváltozás.',
}
