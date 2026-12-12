// All user-facing Romanian text for "Avize suspecte".
// Placeholders in {acolade} are filled in by the code. Keys ending in "Html" may contain
// <strong>, <em> and <a> only; every other value is plain text.
//
// Romanian plurals with numbers: 1 aviz · 2–19 avize · 20+ "de avize" (20 de avize,
// 100 de avize), except when the last two digits are 01–19 (101 avize, 112 avize).
// Where a count can pass 19, use the "…De" variant of a template, or the forms in `plural`.
// Numbers in Romanian format: 22.000 (dot for thousands), 2,5 (comma for decimals).

export const COPY = {
  app: {
    name: 'Avize suspecte',
    tagline: 'Ce avize de transport de lemn merită verificate primele și de ce.',
  },

  meta: {
    pageTitle: 'Avize suspecte · ZebraHack 4.0',
    pageTitleTemplate: '{pagina} · Avize suspecte',
    description:
      'Aplicația verifică avizele de transport de lemn din SUMAL și le pune primele pe cele care merită verificate, cu motivul scris lângă fiecare.',
  },

  nav: {
    label: 'Navigare principală',
    skip: 'Sari la conținut',
    menu: 'Meniu',
    menuOpen: 'Deschide meniul',
    menuClose: 'Închide meniul',
    introducere: 'Introducere',
    ansamblu: 'Ansamblu',
    semnalate: 'Avize semnalate',
    comparatie: 'Comparație',
    vehicul: 'Istoric vehicul',
    operator: 'Istoric operator',
  },

  // The four known situation types. Short labels go on filter chips and group headers;
  // `long` is the full name; `explain` is the one-line plain explanation.
  tipuri: {
    volum: {
      short: 'Volum prea mare',
      long: 'Volum peste capacitatea mijlocului de transport',
      explain:
        'Volumul declarat e mult peste ce declară majoritatea avizelor pentru același mijloc de transport.',
    },
    codRepetat: {
      short: 'Cod repetat',
      long: 'Același cod de aviz apare de mai multe ori',
      explain: 'Un aviz se emite o singură dată, deci un cod care se repetă merită verificat.',
    },
    vehiculRapid: {
      short: 'Vehicul în câteva minute',
      long: 'Același vehicul pe mai multe avize în câteva minute',
      explain:
        'Un transport de lemn durează. Un vehicul nu poate fi încărcat, ajunge la destinație și se întoarce de mai multe ori în câteva minute.',
    },
    noapte: {
      short: 'Serie noaptea',
      long: 'Serie de avize emise noaptea',
      explain: 'Noaptea se transportă rar lemn, deci mai multe avize emise unul după altul noaptea ies din tipar.',
    },
  },

  // "De ce e suspect": one sentence per flag, with the numbers that back it.
  // The vehiculRapid sentence follows the brief's own example word for word.
  motive: {
    volum: '{volum} m³ declarați pe {mijloc}. Majoritatea avizelor pentru {mijloc} au sub {prag} m³.',
    codRepetat: 'Codul {cod} apare pe {n} avize. Un aviz se emite o singură dată.',
    vehiculRapid: '{n} avize în {minute} minute pe același vehicul',
    noapte: '{n} avize emise unul după altul noaptea, între {de} și {pana}.',
    multiple: 'și încă {n} motive',
    multipleOne: 'și încă un motiv',
  },

  intro: {
    hero: {
      eyebrow: 'ZebraHack 4.0 · Tema „Avize suspecte”',
      headline: 'Nu poți citi 22.000 de avize pe zi. Nici nu trebuie.',
      subhead:
        'Aplicația verifică singură avizele de transport de lemn din SUMAL, le pune primele pe cele care merită verificate și scrie lângă fiecare de ce.',
      ctaPrimary: 'Vezi avizele de verificat',
      ctaSecondary: 'Vezi ansamblul zilelor',
      facts: '567.679 de avize · 26 de zile, mai–octombrie 2026 · date din SUMAL',
      stripLabel: 'Ilustrație: o zi de avize pe o axă de 24 de ore. Aproape toate sunt obișnuite, câteva sunt încercuite cu roșu.',
      stripNote: 'Ilustrație: o zi de avize, pe ore. Fiecare liniuță înseamnă câteva sute; în roșu, cele care merită verificate.',
    },

    // Exemplul din pagina de început: un aviz inventat, marcat ca ilustrativ.
    exemplu: {
      tag: 'Exemplu ilustrativ',
      title: 'Așa arată un aviz semnalat',
      label: 'Exemplu de aviz semnalat',
      night: 'noapte',
    },

    // Legenda foii de hartă: doar semnele care apar în aplicație.
    legenda: {
      title: 'Legendă',
      label: 'Legenda semnelor din aplicație',
      normal: 'Aviz fără semnalare',
      flagged: 'Aviz semnalat',
      night: 'Ore de noapte',
      lupa: 'Lupă pe minute',
      score: 'Scor de risc',
      note: 'Fundalul e o hartă de amenajament ilustrativă. Nu arată un loc real.',
    },

    galerie: {
      title: 'Cum arată aplicația',
      note: 'Capturi din aplicație, cu date demonstrative.',
      slides: [
        { img: '1-lista', href: '#/semnalate', link: 'Deschide lista', title: 'Lista de verificat', text: 'Avizele semnalate, cele mai grave sus. Alegi un rând și vezi în dreapta de ce a fost semnalat.', alt: 'Lista avizelor semnalate, cu scorul, motivul și banda zilei pe fiecare rând; în dreapta, panoul cu dovezile pentru avizul ales.' },
        { img: '2-vehicule', href: '#/semnalate', link: 'Deschide lista', title: 'Grupate pe vehicule', text: 'Aceleași avize, ca și carduri, grupate pe vehicule. Le poți grupa și pe tipuri sau pe ore.', alt: 'Avizele semnalate afișate ca și carduri, grupate sub fiecare vehicul, cu linkul spre istoricul vehiculului.' },
        { img: '3-ansamblu', href: '#/ansamblu', link: 'Deschide ansamblul', title: 'Ansamblul zilei', text: 'Câte avize s-au emis în fiecare oră, cu ce mijloace de transport și câte au fost semnalate.', alt: 'Graficul avizelor emise pe ore, cu avizele semnalate dedesubt, și tabelul mijloacelor de transport.' },
        { img: '4-comparatie', href: '#/comparatie', link: 'Deschide comparația', title: 'Două zile, una lângă alta', text: 'O zi obișnuită lângă una cu multe semnalări: ce s-a schimbat și la ce oră.', alt: 'Tabel cu diferențele dintre două zile și graficul avizelor semnalate pe ore pentru fiecare zi.' },
        { img: '5-vehicul', href: '#/semnalate', link: 'Deschide lista', title: 'Istoricul unui vehicul', text: 'Toate avizele unui vehicul pe axa zilei. Seria suspectă e mărită până la minut.', alt: 'Istoricul unui vehicul: axa de 24 de ore, seria de 7 avize mărită între 08:26 și 08:42 și tabelul avizelor.' },
      ],
    },

    problema: {
      title: 'Un inspector poate verifica doar câteva avize. Care?',
      paragraphs: [
        'Fiecare transport de lemn are un aviz în SUMAL: ce operator îl face, cu ce vehicul, de unde pleacă lemnul, cât lemn și la ce oră.',
        'Într-o singură zi se emit cam 22.000. Nimeni nu le poate citi pe toate. Ca să verifici ceva, ai nevoie de un punct de plecare.',
        'Aici îl găsești: o listă scurtă, în ordinea gravității, cu motivul scris lângă fiecare aviz.',
      ],
    },

    verificari: {
      title: 'Patru semne că un aviz merită verificat',
      intro: 'Aplicația caută în fiecare aviz patru situații care, la un transport obișnuit, nu apar:',
      items: [
        {
          tip: 'volum',
          title: 'Mai mult lemn decât încape',
          text: 'O căruță duce câțiva m³, un camion câteva zeci. Un aviz care declară mult peste ce declară de obicei același mijloc de transport merită verificat.',
        },
        {
          tip: 'codRepetat',
          title: 'Același cod de aviz, de mai multe ori',
          text: 'Un aviz se emite o singură dată. Când același cod AV-… apare pe mai multe avize, ceva nu se potrivește.',
        },
        {
          tip: 'vehiculRapid',
          title: 'Același vehicul, mai multe avize în câteva minute',
          text: 'Un vehicul nu poate fi încărcat, ajunge la destinație și se întoarce de mai multe ori în câteva minute.',
        },
        {
          tip: 'noapte',
          title: 'Serii de avize emise noaptea',
          text: 'Noaptea se transportă rar lemn. Mai multe avize emise unul după altul la ore de noapte ies din tipar.',
        },
      ],
      pragHtml:
        'Pragurile <strong>vin din date, nu le-am ales după ureche</strong>: le calculăm din felul în care arată transporturile obișnuite din zilele alese. Le poți muta oricând și vezi pe loc cum se schimbă lista.',
    },

    citire: {
      title: 'Cum citești un aviz semnalat',
      intro: 'Fiecare aviz din listă vine cu patru lucruri:',
      items: [
        {
          title: 'Scorul',
          text: 'Combină toate verificările care s-au aprins pentru aviz. Cu cât e mai mare, cu atât avizul e mai sus în listă. Vezi din ce se compune.',
        },
        {
          title: 'Motivul',
          text: 'O propoziție cu cifrele care o susțin, de exemplu „10 avize în 9 minute pe același vehicul”.',
        },
        {
          title: 'Ziua vehiculului',
          text: 'Toate avizele vehiculului din ziua aceea, pe o axă a orelor. Cele semnalate ies în evidență.',
        },
        {
          title: 'Istoricul',
          text: 'Un clic te duce la toate avizele vehiculului sau ale operatorului și la câte dintre ele au fost semnalate.',
        },
      ],
    },

    sursa: {
      title: 'De unde vin datele',
      // Cele patru paragrafe de mai jos se împart pe două foi: primele două, apoi ultimele două.
      insetTitles: ['SUMAL și API-ul ZebraHack', 'Coduri și ore'],
      paragraphs: [
        'Avizele vin din SUMAL, sistemul în care se înregistrează transporturile de lemn, prin API-ul de date ZebraHack 4.0.',
        'Sunt 567.679 de avize din 26 de zile de miercuri, între mai și octombrie 2026, cam 22.000 pe zi.',
        'Vehiculele și operatorii sunt pseudonimizați: în loc de numere de înmatriculare și nume de firme vezi coduri ca VEH-… și OP-…. Avizele apar cu coduri AV-….',
        'Orele sunt ora locală a României, exact cum apar în date.',
      ],
      glossaryLink: 'Glosarul datelor ZebraHack 4.0',
      glossaryUrl: 'https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/',
      apiLink: 'API-ul de date ZebraHack 4.0',
      apiUrl: 'https://zebrahack.iqnox.tech/api/v1',
    },

    limite: {
      title: 'Un semnal, nu un verdict',
      text: 'O semnalare înseamnă că avizul merită verificat, nu că s-a întâmplat ceva în neregulă. Un tipar neobișnuit poate avea o explicație obișnuită. Decizia rămâne la inspector.',
    },

    final: {
      title: 'Lista e gata. Începe cu primul aviz.',
      cta: 'Vezi avizele de verificat',
    },
  },

  key: {
    title: 'Introdu cheia echipei',
    why: 'Avizele vin din API-ul ZebraHack 4.0, care cere cheia echipei la fiecare cerere.',
    privacy: 'Cheia rămâne doar în acest browser și pleacă doar către API-ul ZebraHack.',
    label: 'Cheia ZebraHack a echipei',
    placeholder: 'Lipește cheia aici',
    submit: 'Încarcă avizele',
    checking: 'Se verifică cheia…',
    errorMissing: 'Introdu cheia ca să putem descărca avizele.',
    errorInvalid: 'API-ul nu a acceptat cheia. Verifică dacă ai copiat-o întreagă, fără spații în plus.',
    demoLink: 'Încearcă cu date demonstrative',
    demoNote: 'Datele demonstrative sunt generate de aplicație, nu vin din SUMAL. Arată cum funcționează aplicația, nu ce s-a întâmplat.',
    change: 'Schimbă cheia',
    forget: 'Șterge cheia din browser',
  },

  days: {
    label: 'Zilele analizate',
    hint: 'Alege una sau mai multe zile',
    note: 'Toate zilele sunt de miercuri, între mai și octombrie 2026. Fiecare zi înseamnă cam 22.000 de avize de descărcat.',
    apply: 'Analizează zilele',
    selectAll: 'Toate zilele',
    clear: 'Golește selecția',
    selectedNone: 'Nicio zi aleasă',
    selectedOne: '1 zi aleasă',
    selected: '{n} zile alese',
    selectedDe: '{n} de zile alese',
    noneError: 'Alege cel puțin o zi.',
  },

  states: {
    loading: {
      day: 'Se descarcă avizele din {zi} · ziua {i} din {n}',
      analysing: 'Se verifică {n} avize…',
      analysingDe: 'Se verifică {n} de avize…',
      slow: 'Poate dura câteva secunde.',
      generic: 'Se încarcă…',
      history: 'Se încarcă istoricul…',
    },
    empty: {
      noDay: {
        title: 'Nicio zi aleasă',
        body: 'Alege una sau mai multe zile ca să vezi avizele.',
        button: 'Alege zilele',
      },
      noAvize: {
        title: 'Niciun aviz în {zi}',
        body: 'API-ul nu a întors avize pentru ziua aceasta. Alege altă zi.',
        button: 'Alege altă zi',
      },
      noFlags: {
        title: 'Niciun aviz semnalat cu filtrul actual',
        body: 'Nu e o eroare: niciun aviz nu trece pragurile alese. Coboară un prag sau alege „Toate”.',
        button: 'Revino la pragurile din date',
      },
      noHistory: {
        title: 'Niciun aviz în istoric',
        body: 'API-ul nu a întors alte avize pentru acest cod.',
        button: 'Înapoi la lista avizelor',
      },
    },
    // Keys match ApiError.kind in js/api.js.
    errors: {
      retea: {
        title: 'Avizele nu s-au descărcat',
        body: 'Nu am putut contacta API-ul. Verifică conexiunea la internet și încearcă din nou.',
        button: 'Reîncearcă',
      },
      cheie: {
        title: 'Cheia nu a fost acceptată',
        body: 'API-ul ZebraHack a refuzat cheia. Introdu din nou cheia echipei.',
        button: 'Schimbă cheia',
      },
      limita: {
        title: 'Prea multe cereri într-un timp scurt',
        body: 'Am reîncercat de câteva ori, dar API-ul cere o pauză. Așteaptă un minut și încearcă din nou.',
        button: 'Reîncearcă',
      },
      server: {
        title: 'Serverul ZebraHack nu răspunde',
        body: 'Problema e la server, nu la tine. Încearcă din nou peste un minut.',
        button: 'Reîncearcă',
      },
      necunoscut: {
        title: 'Ceva nu a mers',
        body: 'Reîncarcă pagina. Dacă se repetă, încearcă aplicația cu date demonstrative.',
        button: 'Reîncarcă pagina',
      },
      partial: {
        title: 'Unele zile nu s-au descărcat',
        body: 'Lipsesc avizele din {zile}. Lista e completă pentru zilele descărcate.',
        button: 'Reîncearcă zilele lipsă',
      },
    },
  },

  demoBanner: {
    text: 'Date demonstrative: avizele sunt generate de aplicație și nu vin din SUMAL.',
    action: 'Folosește date reale',
  },

  flagged: {
    title: 'Avize semnalate',
    headerOne: '1 aviz de verificat',
    header: '{n} avize de verificat',
    headerDe: '{n} de avize de verificat',
    subline: 'din {total} emise în {zile} · cele mai grave sus',
    sortLabel: 'Ordonează',
    sortScore: 'După scor',
    sortType: 'Pe tipuri',
    filterLabel: 'Tip de situație',
    filterAll: 'Toate',
    groupHeader: '{tip} · {n}',
    columns: {
      scor: 'Scor',
      aviz: 'Aviz',
      motiv: 'De ce e suspect',
      ziuaVehiculului: 'Ziua vehiculului',
      vehicul: 'Vehicul',
      operator: 'Operator',
      ora: 'Ora',
      volum: 'Volum (m³)',
      mijloc: 'Mijloc',
    },
    showMore: 'Arată încă {n}',
    note: 'Un aviz semnalat merită verificat. Semnalarea nu e o dovadă.',
    detail: {
      empty: 'Alege un aviz din listă ca să vezi de ce e semnalat.',
      scoreLabel: 'Prioritate de verificare',
      scoreHint: 'Cu cât scorul e mai mare, cu atât avizul e mai sus în listă.',
      composition: 'Din ce se compune scorul',
      evidence: 'Dovezi',
      timeline: 'Ziua vehiculului',
      timelineHint: 'Toate avizele vehiculului {vehicul} din {zi}, după oră. Cele semnalate sunt marcate.',
      timelineFlagged: 'semnalat',
      timelineNormal: 'fără semnalare',
      timelineCurrent: 'avizul deschis',
      vehicleHistory: 'Istoric vehicul',
      operatorHistory: 'Istoric operator',
      close: 'Închide detaliile',
      copyCode: 'Copiază codul avizului',
      copied: 'Codul a fost copiat.',
      keyboardHint: 'J / K: avizul următor / anterior',
      fields: {
        zi: 'Ziua',
        ora: 'Ora',
        vehicul: 'Vehicul',
        operator: 'Operator',
        provenienta: 'Proveniență',
        mijloc: 'Mijloc de transport',
        volum: 'Volum declarat',
        status: 'Status',
      },
    },
  },

  thresholds: {
    title: 'Pragurile',
    intro: 'Mută un prag și lista avizelor semnalate se actualizează pe loc.',
    origin: 'Valorile de pornire vin din distribuția avizelor din zilele alese: ce declară majoritatea transporturilor e obișnuit, ce iese mult peste merită verificat.',
    reset: 'Revino la pragurile din date',
    fromData: 'din date: {v}',
    labels: {
      volum: 'Volum maxim obișnuit pentru {mijloc} (m³)',
      vehiculRapidMinute: 'Avize pe același vehicul la mai puțin de (minute)',
      vehiculRapidCount: 'Număr minim de avize pe același vehicul',
      noapteDe: 'Noaptea începe la',
      noaptePana: 'Noaptea se termină la',
      noapteCount: 'Număr minim de avize într-o serie de noapte',
      codRepetat: 'Codul de aviz apare de cel puțin (ori)',
    },
  },

  overview: {
    title: 'Ansamblul zilelor alese',
    intro: 'Cât lemn a circulat, când și cu ce mijloace de transport.',
    kpi: {
      avize: 'avize emise',
      volum: 'm³ declarați',
      vehicule: 'vehicule',
      operatori: 'operatori',
      semnalate: 'avize semnalate',
    },
    volume: {
      title: 'Cât lemn a circulat',
      hint: 'Volumul total declarat în avize, în m³, pentru fiecare zi aleasă.',
    },
    perHour: {
      title: 'La ce oră se emit avizele',
      hint: 'Câte avize s-au emis în fiecare oră din zi, după ora locală.',
    },
    byMijloc: {
      title: 'Cu ce s-a transportat lemnul',
      hint: 'Avizele și volumul pe fiecare mijloc de transport.',
    },
    byStatus: {
      title: 'În ce status sunt avizele',
      hint: 'Câte avize are fiecare status, așa cum apare în SUMAL.',
    },
    cta: 'Vezi avizele de verificat',
  },

  compare: {
    title: 'Compară două zile',
    explanation: 'Pune o zi obișnuită lângă o zi cu multe semnalări și vezi ce se schimbă: câte avize, la ce oră și ce tipuri de situații.',
    pick: 'Alege două zile',
    dayA: 'Prima zi',
    dayB: 'A doua zi',
    button: 'Compară zilele',
    sameDay: 'Alege două zile diferite.',
    labels: {
      avize: 'Avize emise',
      volum: 'Volum total (m³)',
      semnalate: 'Avize semnalate',
      rata: 'Semnalate la 1.000 de avize',
      peTipuri: 'Semnalate pe tipuri',
      peOre: 'Avize pe ore',
      diferenta: 'Diferență',
    },
  },

  entity: {
    vehicleTitle: 'Vehiculul {id}',
    operatorTitle: 'Operatorul {id}',
    summary: 'Pe scurt',
    fields: {
      avize: 'Avize în total',
      semnalate: 'Avize semnalate',
      zile: 'Zile cu avize',
      volum: 'Volum total (m³)',
      mijloace: 'Mijloace de transport',
      operatori: 'Operatori',
      vehicule: 'Vehicule',
    },
    timeline: 'Toate avizele, în ordinea datei și a orei',
    flaggedInHistory: 'Semnalate în istoric',
    noneFlagged: 'Niciun aviz semnalat în istoric.',
    back: 'Înapoi la lista avizelor',
    note: 'Istoricul arată avizele declarate. Un aviz semnalat merită verificat, nu e o dovadă.',
  },

  mijloc: {
    auto: 'camion',
    atelaj: 'atelaj (căruță)',
    feroviar: 'tren',
    naval: 'navă',
    tehnologic: 'utilaj tehnologic',
    necunoscut: 'mijloc necunoscut',
  },

  // Forms for counted nouns: [1, 2–19, 20+ with "de"].
  plural: {
    aviz: ['aviz', 'avize', 'de avize'],
    zi: ['zi', 'zile', 'de zile'],
    minut: ['minut', 'minute', 'de minute'],
    vehicul: ['vehicul', 'vehicule', 'de vehicule'],
    operator: ['operator', 'operatori', 'de operatori'],
    motiv: ['motiv', 'motive', 'de motive'],
  },

  footer: {
    team: 'Făcut de echipa Integar la ZebraHack 4.0',
    source: 'Date: SUMAL, prin API-ul de date ZebraHack 4.0. Vehiculele și operatorii sunt pseudonimizați.',
  },
};
