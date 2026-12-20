// patologias.js — tratamiento antibiótico sugerido por patología.
// Fuente: Doti FJ. Uso práctico de los antibióticos en la clínica de pequeños
// animales. Inter-Médica, 2009. Cap. 2 "Manual práctico para el empleo de los
// antibióticos" (tablas "Tratamiento sugerido").
//
// Cada fila: [fármaco, nivel, dosis, eficacia, opciones]
//   fármaco  clave de NOMBRES (y, si existe, id en drugs.js para calcular)
//   nivel    'DA' dosis alta · 'DB' dosis baja · '' sin dato
//   dosis    tramos "valor FREC" separados por '-': "12,5 DVD-25 DVD".
//            FREC: UVD c/24 h · DVD c/12 h · TVD c/8 h · CVD c/6 h.
//            Sufijos del valor: UI (UI/kg), mgT (mg totales por animal).
//            Un '?' tras la frecuencia indica que el escaneo la dejó ilegible.
//   eficacia 'MB' · 'B' · 'M' · '' (sin dato)
//   opciones { dur, n (nota), via, warn, txt (texto libre), nocalc }
// Combinaciones: { combo: [filas], ef, via, n }.
'use strict';

const PAT_NOMBRES = {
  amikacina: 'Amikacina', gentamicina: 'Gentamicina', amoxicilina: 'Amoxicilina',
  amoxiclav: 'Amoxicilina + ác. clavulánico', ampicilina: 'Ampicilina',
  penicilinag: 'Penicilina G procaínica', penibenza: 'Penicilina G procaínica/benzatínica',
  cefalexina: 'Cefalexina', cefadroxil: 'Cefadroxilo', cefalotina: 'Cefalotina',
  ceftiofur: 'Ceftiofur', imipenem: 'Imipenem', doxiciclina: 'Doxiciclina',
  tetraciclina: 'Tetraciclina', enrofloxacino: 'Enrofloxacina', marbofloxacina: 'Marbofloxacina',
  orbifloxacina: 'Orbifloxacina', difloxacina: 'Difloxacina', clindamicina: 'Clindamicina',
  lincomicina: 'Lincomicina', eritromicina: 'Eritromicina', azitromicina: 'Azitromicina',
  claritromicina: 'Claritromicina', tms: 'Sulfadiacina + trimetoprima', metronidazol: 'Metronidazol',
  cloranfenicol: 'Cloranfenicol', rifampicina: 'Rifampicina', vancomicina: 'Vancomicina',
  penidhs: 'Penicilina procaínica + benzatínica + dihidroestreptomicina',
  fluconazol: 'Fluconazol', griseofulvina: 'Griseofulvina', itraconazol: 'Itraconazol',
  ketoconazol: 'Ketoconazol', clotrimazol: 'Clotrimazol', enilconazol: 'Enilconazol',
  miconazol: 'Miconazol', nistatina: 'Nistatina', imidocarb: 'Imidocarb',
  diaminaceno: 'Diaceturato de diaminaceno (diminazeno)', toltrazuril: 'Toltrazuril', pirimetamina: 'Pirimetamina',
  ciprofloxacina: 'Ciprofloxacina', tetraciclinas: 'Tetraciclinas',
};

// Fármacos que abren la calculadora con otro id de drugs.js.
const PAT_CALC = { penibenza: 'penicilinag' };

const PAT_SISTEMAS = [
  { id: 'uro', name: 'Aparato urogenital' },
  { id: 'piel', name: 'Piel' },
  { id: 'oido', name: 'Oído' },
  { id: 'resp', name: 'Aparato respiratorio' },
  { id: 'dig', name: 'Boca y aparato digestivo' },
  { id: 'osteo', name: 'Huesos y articulaciones' },
  { id: 'sangre', name: 'Sangre e infecciones sistémicas' },
  { id: 'ojo', name: 'Ojo' },
];

const PAT_VIAS = { oral: 'Oral', par: 'Parenteral', combo: 'Combinaciones', top: 'Tópico', colirio: 'Colirios', otros: 'Otros tratamientos citados' };

const ENRO_GATO = '⚠ En gatos el prospecto advierte no superar 5 mg/kg/día de enrofloxacina (riesgo de degeneración retiniana).';
const VD = 'el escaneo perdió una letra de la frecuencia («VD»): verificar en el libro';

const PATOLOGIAS = [
  // ═══════════════════════════ PERRO ═══════════════════════════
  { id: 'p-genital', sp: 'p', sis: 'uro', t: 'Infecciones del tracto genital', kw: 'metritis piometra prostatitis vaginitis balanopostitis utero prostata', pag: 84, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['cefadroxil', 'DB', '20 DVD-30 DVD', 'M'],
      ['cefalexina', 'DB', '20 DVD-30 DVD', 'M'],
      ['difloxacina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DB', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DB', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
      ['tms', 'DA', '30 UVD-30 DVD', 'M'],
    ],
    par: [
      ['amikacina', 'DA', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DA', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-urinario', sp: 'p', sis: 'uro', t: 'Infecciones del aparato urinario', kw: 'cistitis itu infeccion urinaria pielonefritis vejiga riñon', pag: 86, g: {
    oral: [
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'M'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'M'],
      ['difloxacina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DB', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DB', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DB', '2,5 UVD-7,5 UVD', 'MB'],
      ['tms', 'DA', '30 UVD-30 DVD', 'M'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DB', '2,2 UVD-4,4 UVD', 'B'],
      ['enrofloxacino', 'DB', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-pioderma', sp: 'p', sis: 'piel', t: 'Piodermitis superficial y profunda', kw: 'pioderma piodermia foliculitis forunculosis piel dermatitis bacteriana', pag: 88,
    nota: 'En piodermitis superficiales se recomiendan 30 días de tratamiento antibiótico. En las profundas, prolongarlo a 60-90 días según criterio del médico veterinario.', g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['azitromicina', 'DB', '10 UVD-20 UVD', 'M'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'MB'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'M'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-20 UVD', 'MB'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'M'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'M'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
      ['rifampicina', 'DA', '10 UVD-20 UVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'B'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-20 UVD', 'MB'],
      ['gentamicina', 'DA', '5 UVD-10 UVD', 'B'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-heridas', sp: 'p', sis: 'piel', t: 'Infecciones en heridas y mordeduras', kw: 'mordedura herida laceracion pelea', pag: 90, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['azitromicina', 'DA', '10 UVD-20 UVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'B'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'M'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'M'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'M'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'M'],
      ['rifampicina', 'DA', '10 UVD-20 UVD', 'B'],
    ],
    par: [
      ['cefalotina', 'DA', '10 DVD-30 DVD', 'M'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'M'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'B'],
    ] } },

  { id: 'p-abscesos', sp: 'p', sis: 'piel', t: 'Abscesos', kw: 'absceso flemon celulitis', pag: 92, g: {
    oral: [
      ['amoxicilina', 'DA', '11 TVD-20 TVD?', 'B'],
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'MB'],
      ['ampicilina', 'DA', '20 CVD-30 TVD', 'B'],
      ['azitromicina', 'DA', '10 UVD-20 UVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DA', '25 TVD-50 DVD', 'MB'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'B'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'B'],
      ['rifampicina', 'DA', '10 UVD-20 UVD', 'B'],
    ],
    par: [
      ['cefalotina', 'DA', '10 DVD-30 DVD', 'B'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'B'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'MB'],
    ] } },

  { id: 'p-sacos', sp: 'p', sis: 'piel', t: 'Infección y absceso de los sacos anales', kw: 'saculitis sacos anales glandulas perianal', pag: 94, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'B'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'B'],
    ],
    par: [
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'B'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ],
    combo: [
      { combo: [['penidhs', 'DA', '20000UI', '', { txt: '20.000 UI/kg + 20 mg/kg IM cada 72 h', f: 'c/72 h', via: 'IM' }]], ef: 'MB' },
      { combo: [
        ['penidhs', 'DA', '20000UI', '', { txt: '20.000 UI/kg + 20 mg/kg IM cada 72 h', f: 'c/72 h', via: 'IM' }],
        ['enrofloxacino', 'DA', '20', '', { txt: '20 mg/kg cada 48 h', f: 'c/48 h' }],
      ], ef: 'MB' },
      { combo: [['ampicilina', 'DA', '20 DVD'], ['enrofloxacino', 'DA', '5 DVD']], via: 'oral', ef: 'MB' },
      { combo: [['ampicilina', 'DA', '20 DVD'], ['marbofloxacina', 'DA', '2,5 DVD']], via: 'oral', ef: 'MB' },
    ] } },

  { id: 'p-otitis', sp: 'p', sis: 'oido', t: 'Infecciones del conducto auditivo externo y del oído medio', kw: 'otitis externa media oido conducto auditivo', pag: 96, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'B'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'B'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-dermatofitos', sp: 'p', sis: 'piel', t: 'Dermatofitosis', kw: 'tiña microsporum trichophyton hongos micosis antifungico', pag: 98, g: {
    oral: [
      ['fluconazol', 'DA', '5 UVD-10 UVD', 'B'],
      ['griseofulvina', 'DA', '25 DVD-50 DVD', 'MB'],
      ['itraconazol', 'DA', '5 DVD-10 DVD', 'B'],
      ['ketoconazol', 'DA', '5 UVD-15 UVD', 'B'],
    ],
    top: [
      ['clotrimazol', '', '', 'B', { txt: 'c/8 h' }],
      ['enilconazol', '', '', 'B', { txt: 'Frecuencia ilegible en el escaneo («VD»)', warn: 'Verificar la frecuencia en el libro.' }],
      ['ketoconazol', '', '', 'MB', { txt: 'Frecuencia ilegible en el escaneo («IVD», probablemente c/24 h)', warn: 'Verificar la frecuencia en el libro.' }],
      ['miconazol', '', '', 'B', { txt: 'c/8 h' }],
      ['nistatina', '', '', 'M', { txt: 'c/6 h' }],
    ] } },

  { id: 'p-malassezia', sp: 'p', sis: 'piel', t: 'Dermatitis por Malassezia', kw: 'malassezia levaduras hongos seborrea antifungico', pag: 99, g: {
    oral: [
      ['fluconazol', 'DA', '5 DVD-10 UVD', 'B'],
      ['itraconazol', 'DA', '', 'B', { txt: '25 mg/kg – 50 mg/kg («VD») según el escaneo', nocalc: true,
        warn: 'Probable error del escaneo: esa dosis coincide con la de griseofulvina. En dermatofitosis el mismo libro indica itraconazol 5–10 mg/kg c/12 h. Verificar en el libro antes de usar.' }],
      ['ketoconazol', 'DA', '5 UVD-15 UVD', 'MB'],
    ],
    top: [
      ['enilconazol', '', '', 'B', { txt: 'Sin frecuencia indicada' }],
      ['ketoconazol', '', '', 'MB', { txt: 'Sin frecuencia indicada' }],
      ['miconazol', '', '', '', { txt: 'Sin frecuencia indicada' }],
      ['nistatina', '', '', 'M', { txt: 'Sin frecuencia indicada' }],
    ] } },

  { id: 'p-resp-alta', sp: 'p', sis: 'resp', t: 'Infecciones de las vías respiratorias superiores', kw: 'rinitis sinusitis traqueitis tos de las perreras traqueobronquitis laringitis', pag: 100, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['azitromicina', 'DA', '10 UVD-20 UVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'MB'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'MB'],
      ['tms', '', '30 UVD-30 DVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DB', '2,2 UVD-4,4 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'B'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-resp-baja', sp: 'p', sis: 'resp', t: 'Infecciones de las vías respiratorias bajas (neumonía)', kw: 'neumonia bronconeumonia bronquitis pulmon', pag: 102, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DA', '25 TVD-50 TVD', 'M'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'MB'],
      ['tms', 'DA', '30 UVD-30 DVD', 'B'],
    ],
    par: [
      ['amikacina', 'DA', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DA', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'p-periodontal', sp: 'p', sis: 'dig', t: 'Infecciones de las encías y del tejido periodontal', kw: 'gingivitis periodontitis enfermedad periodontal boca dental sarro estomatitis', pag: 104, g: {
    oral: [
      ['amoxicilina', 'DA', '11 TVD-20 TVD', 'B'],
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['azitromicina', 'DB', '10 UVD-20 UVD', 'M'],
      ['cloranfenicol', 'DA', '25 TVD-50 TVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'MB'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'B'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'B'],
      ['metronidazol', 'DB', '7,5 DVD-15 DVD', 'MB'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'MB'],
    ],
    par: [
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['penibenza', 'DA', '10000UI UVD-20000UI UVD', 'MB'],
      ['metronidazol', 'DB', '7,5 DVD-15 DVD', 'MB'],
    ],
    combo: [
      { combo: [['metronidazol', '', '7,5 DVD'], ['enrofloxacino', '', '5 DVD']], via: 'oral o parenteral', ef: '' },
      { combo: [['metronidazol', '', '7,5 DVD'], ['marbofloxacina', '', '2,5 DVD']], via: 'oral', ef: '' },
    ] } },

  { id: 'p-helicobacter', sp: 'p', sis: 'dig', t: 'Gastritis y úlcera gástrica (Helicobacter)', kw: 'gastritis ulcera helicobacter estomago vomitos cronicos', pag: 106,
    nota: 'Todos los tratamientos antibióticos contra Helicobacter deben combinarse con omeprazol o ranitidina. El antibiótico debe durar al menos 7 días y se continúa con omeprazol por lo menos 15 días más.', g: {
    oral: [
      ['amoxicilina', 'DB', '11 TVD-20 TVD?', 'B'],
      ['amoxiclav', 'DB', '12,5 TVD-25 DVD', 'B'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'B'],
      ['metronidazol', 'DB', '7,5 DVD-15 DVD', 'B'],
    ],
    combo: [
      { combo: [['claritromicina', '', '5 DVD'], ['amoxicilina', '', '20 DVD']], via: 'oral', ef: 'MB' },
      { combo: [['doxiciclina', '', '20 DVD', '', { warn: 'Dosis inusualmente alta para doxiciclina (en el resto del libro: 5–10 mg/kg). Verificar en el libro.' }], ['metronidazol', '', '7,5 DVD']], via: 'oral', ef: 'MB' },
    ] } },

  { id: 'p-gastroenteritis', sp: 'p', sis: 'dig', t: 'Gastroenteritis infecciosa', kw: 'gastroenteritis diarrea enteritis parvovirus colitis vomitos', pag: 108,
    nota: 'El variado espectro bacteriano de las gastroenteritis hace casi imposible la terapia con un solo antibiótico: en casi todos los casos hay que recurrir a combinaciones, parenterales los primeros días y, con el paciente sin vómitos, se pasa a la combinación oral.', g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
    ],
    par: [
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ],
    combo: [
      { combo: [
        ['metronidazol', 'DA', '7,5 DVD-15 DVD', '', { txt: 'Comenzar con 15 mg/kg c/12 h y continuar con 7,5 mg/kg c/12 h' }],
        ['enrofloxacino', 'DA', '10 DVD'],
      ], via: 'parenteral y luego oral', ef: '' },
      { combo: [['cefalotina', 'DA', '30 DVD'], ['amikacina', 'DA', '30 UVD']], via: 'parenteral', ef: 'B' },
    ] } },

  { id: 'p-oseas', sp: 'p', sis: 'osteo', t: 'Infecciones óseas (osteomielitis)', kw: 'osteomielitis hueso fractura expuesta', pag: 110,
    nota: 'Infección crónica (osteomielitis): en general 21 a 45 días de tratamiento.', g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'M'],
      ['cloranfenicol', 'DA', '25 TVD-50 TVD', 'M'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'B'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'M'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'M'],
    ],
    par: [
      ['imipenem', 'DA', '10 TVD-30 TVD', 'MB'],
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'M'],
      ['vancomicina', 'DA', '10 TVD-20 DVD', 'MB', { txt: '10 a 20 mg/kg cada 8-12 h', via: 'EV' }],
    ],
    combo: [
      { combo: [['amikacina', 'DA', '30 UVD'], ['ampicilina', 'DA', '20 TVD']], ef: 'B' },
      { combo: [['gentamicina', 'DA', '10 UVD'], ['ampicilina', 'DA', '20 TVD?']], ef: 'B' },
      { combo: [['enrofloxacino', 'DA', '10 DVD'], ['penibenza', 'DA', '20000UI UVD']], ef: 'B' },
    ] } },

  { id: 'p-articulares', sp: 'p', sis: 'osteo', t: 'Infecciones articulares', kw: 'artritis septica articulacion', pag: 112, g: {
    oral: [
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'B'],
      ['azitromicina', 'DA', '10 UVD-20 UVD', 'B'],
      ['cefadroxil', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DA', '25 TVD-50 TVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'B'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'B'],
      ['eritromicina', 'DA', '10 TVD-20 TVD', 'MB'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'B'],
      ['tms', 'DA', '30 UVD-30 DVD', 'B'],
      ['rifampicina', 'DA', '10 UVD-20 UVD', 'B'],
    ],
    par: [
      ['cefalotina', 'DB', '10 TVD-30 DVD', 'B'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['lincomicina', 'DA', '10 UVD-20 DVD', 'B'],
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'B'],
    ] } },

  { id: 'p-septicemia', sp: 'p', sis: 'sangre', t: 'Septicemia', kw: 'sepsis septicemia bacteriemia shock septico', pag: 114, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'B'],
      ['cefalexina', 'DA', '20 TVD-30 TVD', 'B'],
      ['difloxacina', 'DA', '5 UVD-10 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 DVD', 'B'],
      ['marbofloxacina', 'DA', '2 UVD-5 DVD', 'B'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
    ],
    par: [
      ['amikacina', 'DA', '15 UVD-30 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 DVD', 'MB'],
      ['gentamicina', 'DA', '4 DVD-10 UVD', 'MB'],
      ['imipenem', 'DA', '10 TVD-30 TVD', 'MB'],
    ],
    combo: [
      { combo: [['amikacina', '', '30 UVD'], ['cefalotina', '', '30 TVD']], ef: 'MB' },
      { combo: [['enrofloxacino', '', '10 DVD'], ['metronidazol', '', '15 DVD']], ef: 'MB' },
    ] } },

  { id: 'p-ehrlichia', sp: 'p', sis: 'sangre', t: 'Ehrlichiosis', kw: 'ehrlichia ehrlichiosis garrapata rickettsia hemoparasitos', pag: 116, g: {
    oral: [
      ['doxiciclina', 'DA', '5 DVD', 'MB', { dur: '42 días' }],
      ['doxiciclina', 'DA', '10 UVD', 'MB', { dur: '42 días' }],
      ['tetraciclina', 'DA', '22 TVD', 'B', { dur: '30 días' }],
      ['cloranfenicol', 'DA', '50 TVD', 'B'],
      ['enrofloxacino', 'DA', '10 DVD', 'B', { dur: '21 días' }],
    ],
    par: [
      ['imidocarb', 'DA', '3 UVD-7,5 UVD', 'B', { via: 'IM', txt: 'Diluir en suero (3 a 7,5 mg/kg) IM o 0,5 ml/10 kg; 2 aplicaciones con 14 días de intervalo',
        f: '2 aplicaciones con 14 días de intervalo', warn: 'El rango quedó dudoso en el escaneo: verificar en el libro. 0,5 ml/10 kg de imidocarb al 12 % equivale a 6 mg/kg.' }],
    ] } },

  { id: 'p-babesia', sp: 'p', sis: 'sangre', t: 'Babesiosis', kw: 'babesia babesiosis garrapata hemoparasitos', pag: 118, g: {
    par: [
      ['diaminaceno', 'DA', '3,5 UVD', 'MB', { txt: '3,5 mg/kg, dosis única; se puede repetir a los 7 días', f: 'dosis única (repetir a los 7 días si hace falta)', via: 'IM' }],
      ['imidocarb', 'DA', '6 UVD', 'MB', { txt: '6 mg/kg, 2 aplicaciones con 14 días de intervalo', f: '2 aplicaciones con 14 días de intervalo', via: 'IM' }],
    ],
    otros: [
      ['metronidazol', 'DA', '15 DVD', '', { dur: '7 a 10 días' }],
      ['clindamicina', 'DA', '25 UVD', '', { dur: '7 a 10 días' }],
    ] } },

  { id: 'p-hepatozoon', sp: 'p', sis: 'sangre', t: 'Hepatozoonosis', kw: 'hepatozoon hepatozoonosis garrapata hemoparasitos', pag: 119, g: {
    oral: [
      ['toltrazuril', '', '20 UVD', 'MB', { dur: '3 a 5 días' }],
    ],
    par: [
      ['imidocarb', '', '6 UVD', 'B', { txt: '6 mg/kg; repetir a los 14 días', f: 'repetir a los 14 días', via: 'IM' }],
      ['diaminaceno', '', '3,5 UVD', 'M', { txt: '3,5 mg/kg, dosis única; se puede repetir a los 7 días', f: 'dosis única (repetir a los 7 días si hace falta)', via: 'IM' }],
    ],
    otros: [
      ['tms', '', '30 DVD', '', { dur: '7 a 14 días' }],
      ['pirimetamina', '', '0,25 UVD', '', { dur: '7 a 10 días' }],
      ['clindamicina', '', '10 TVD', '', { dur: '14 a 28 días' }],
    ] } },

  // ═══════════════════════════ GATO ═══════════════════════════
  { id: 'g-foliculitis', sp: 'g', sis: 'piel', t: 'Infecciones de la piel: foliculitis', kw: 'foliculitis pioderma piodermia acne felino piel', pag: 120, g: {
    oral: [
      ['amoxicilina', 'DA', '10 TVD-20 DVD', 'M'],
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'MB'],
      ['ampicilina', 'DA', '20 CVD-30 TVD', 'M'],
      ['azitromicina', 'DA', '5 UVD-10 UVD', 'B'],
      ['cefadroxil', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DB', '50mgT DVD-75mgT DVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'MB'],
      ['tms', 'DA', '30 UVD-30 DVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'B'],
      ['cefalotina', 'DA', '10 TVD-30 DVD', 'B'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'B'],
    ] } },

  { id: 'g-abscesos', sp: 'g', sis: 'piel', t: 'Abscesos y heridas', kw: 'absceso herida mordedura pelea flemon', pag: 122, g: {
    oral: [
      ['amoxicilina', 'DA', '11 TVD-20 TVD', 'B'],
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'MB'],
      ['ampicilina', 'DA', '20 CVD-30 TVD', 'M'],
      ['azitromicina', 'DA', '5 UVD-10 UVD', 'B'],
      ['cefadroxil', 'DB', '20 DVD-30 DVD', 'B'],
      ['cefalexina', 'DB', '20 DVD-30 DVD', 'B'],
      ['cloranfenicol', 'DB', '50mgT DVD-75mgT DVD', 'MB'],
    ],
    par: [
      ['cefalotina', 'DA', '10 TVD-30 DVD', 'M'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'B'],
    ] } },

  { id: 'g-otitis', sp: 'g', sis: 'oido', t: 'Otitis externa', kw: 'otitis oido conducto auditivo', pag: 124, g: {
    oral: [
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'MB'],
      ['azitromicina', 'DB', '5 UVD-10 UVD', 'B'],
      ['cefadroxil', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DB', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DB', '50mgT DVD-75mgT DVD', 'B'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'B'],
      ['enrofloxacino', 'DB', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DB', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DB', '2,5 UVD-7,5 UVD', 'MB'],
      ['tms', 'DA', '30 UVD-30 DVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['cefalotina', 'DB', '10 TVD-30 DVD', 'M'],
      ['ceftiofur', 'DB', '2,2 UVD-4,4 UVD', 'B'],
      ['enrofloxacino', 'DB', '5 UVD-10 UVD', 'MB'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'g-resp-alta', sp: 'g', sis: 'resp', t: 'Infecciones de las vías respiratorias superiores', kw: 'rinitis coriza rinotraqueitis complejo respiratorio felino sinusitis estornudos', pag: 126, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'B'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'B'],
      ['cloranfenicol', 'DA', '50mgT DVD-75mgT DVD', 'M'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'M'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
      ['tms', 'DA', '30 UVD-30 DVD', 'M'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'B'],
      ['gentamicina', 'DB', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'g-neumonia', sp: 'g', sis: 'resp', t: 'Infecciones de las vías respiratorias bajas (neumonía)', kw: 'neumonia bronconeumonia bronquitis pulmon', pag: 128, g: {
    oral: [
      ['amoxicilina', 'DA', '10 TVD-20 DVD', 'B'],
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['cefadroxil', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cefalexina', 'DA', '20 DVD-30 DVD', 'MB'],
      ['cloranfenicol', 'DA', '50mgT DVD-75mgT DVD', 'B'],
      ['doxiciclina', 'DA', '5 UVD-10 UVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'MB'],
      ['orbifloxacina', 'DA', '2,5 UVD-7,5 UVD', 'B'],
      ['tms', 'DA', '30 UVD-30 DVD', 'B'],
    ],
    par: [
      ['amikacina', 'DB', '15 UVD-30 UVD', 'MB'],
      ['ceftiofur', 'DA', '2,2 UVD-4,4 UVD', 'MB'],
      ['gentamicina', 'DA', '5 UVD-10 UVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'MB'],
      ['imipenem', 'DB', '10 TVD-30 TVD', 'MB'],
    ] } },

  { id: 'g-periodontal', sp: 'g', sis: 'dig', t: 'Infecciones de las encías y del tejido periodontal', kw: 'gingivitis estomatitis periodontitis boca dental gingivoestomatitis', pag: 130, g: {
    oral: [
      ['amoxicilina', 'DA', '11 TVD-20 TVD', 'B'],
      ['amoxiclav', 'DB', '12,5 DVD-25 DVD', 'MB'],
      ['ampicilina', 'DA', '20 CVD-30 TVD', 'M'],
      ['azitromicina', 'DA', '5 UVD-10 UVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'MB'],
      ['cloranfenicol', 'DA', '50mgT DVD-75mgT DVD', 'MB'],
      ['eritromicina', 'DA', '10 TVD-20 TVD', 'MB'],
      ['metronidazol', 'DB', '7,5 DVD-15 DVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'MB'],
    ],
    par: [
      ['penicilinag', 'DA', '10000UI UVD-20000UI UVD', 'B'],
      ['metronidazol', 'DB', '7,5 DVD-15 DVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'MB'],
    ] } },

  { id: 'g-gastroenteritis', sp: 'g', sis: 'dig', t: 'Gastroenteritis', kw: 'gastroenteritis diarrea enteritis campylobacter colitis vomitos', pag: 132,
    nota: 'En general, las gastroenteritis (tanto felinas como caninas) deben tratarse con la combinación de dos o tres antibacterianos.', g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'B'],
      ['cloranfenicol', 'DA', '50mgT DVD-75mgT DVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'M'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'B', { n: 'De primera elección en gastroenteritis por Campylobacter spp.' }],
      ['metronidazol', 'DA', '7,5 DVD-15 DVD', 'B', { n: 'Efectivo en combinación con otro antibacteriano que complete el espectro.' }],
    ],
    par: [
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'M'],
      ['imipenem', 'DA', '10 TVD-30 TVD', 'MB'],
      ['metronidazol', 'DA', '7,5 DVD-15 DVD', 'B', { n: 'Efectivo en combinación con otro antibacteriano que complete el espectro.' }],
    ],
    combo: [
      { combo: [['enrofloxacino', 'DA', '10 DVD'], ['metronidazol', 'DA', '15 DVD']], ef: '' },
    ] } },

  { id: 'g-peritonitis', sp: 'g', sis: 'dig', t: 'Peritonitis', kw: 'peritonitis abdomen septico', pag: 134, g: {
    oral: [
      ['amoxiclav', 'DA', '12,5 DVD-25 DVD', 'MB'],
      ['cloranfenicol', 'DA', '50mgT DVD-75mgT DVD', 'B'],
      ['enrofloxacino', 'DA', '5 UVD-10 DVD', 'M'],
      ['marbofloxacina', 'DA', '2 UVD-5 UVD', 'M'],
    ],
    par: [
      ['enrofloxacino', 'DA', '5 UVD-10 DVD', 'M'],
      ['imipenem', 'DA', '10 TVD-30 TVD', 'MB'],
    ],
    combo: [
      { combo: [['cefalotina', 'DA', '30 DVD'], ['metronidazol', 'DA', '15 DVD']], via: 'parenteral', ef: 'B' },
      { combo: [['enrofloxacino', 'DA', '10 DVD'], ['metronidazol', 'DA', '15 DVD']], ef: 'MB' },
      { combo: [
        ['penidhs', 'DA', '20000UI', '', { txt: '20.000 UI/kg + 20 mg/kg IM cada 72 h', f: 'c/72 h', via: 'IM' }],
        ['enrofloxacino', 'DA', '10 UVD', '', { via: 'parenteral' }],
      ], ef: 'MB' },
    ] } },

  { id: 'g-hemoplasma', sp: 'g', sis: 'sangre', t: 'Anemia infecciosa felina (hemobartonelosis)', kw: 'hemobartonella mycoplasma haemofelis hemoplasmosis anemia infecciosa', pag: 136, g: {
    oral: [
      ['azitromicina', 'DA', '5 UVD-10 UVD', 'M', { dur: '10 días' }],
      ['doxiciclina', 'DA', '10 DVD', 'MB', { dur: '14 a 28 días' }],
      ['tetraciclina', 'DA', '20 TVD', 'MB', { dur: '21 días' }],
    ] } },

  { id: 'g-conjuntivitis', sp: 'g', sis: 'ojo', t: 'Conjuntivitis', kw: 'conjuntivitis ojo clamidia chlamydophila mycoplasma colirio', pag: 138, g: {
    oral: [
      ['azitromicina', 'DA', '10 UVD-20 UVD', 'B'],
      ['cloranfenicol', 'DB', '50mgT DVD-75mgT DVD', 'B'],
      ['clindamicina', 'DA', '5,5 DVD-11 DVD', 'B'],
      ['doxiciclina', 'DA', '5 DVD-10 DVD', 'MB'],
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'B'],
      ['eritromicina', 'DA', '10 TVD-20 DVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'B'],
    ],
    par: [
      ['enrofloxacino', 'DA', '5 UVD-10 UVD', 'B'],
      ['lincomicina', 'DA', '10 DVD-20 DVD', 'B'],
    ],
    colirio: [
      ['cloranfenicol', '', '', 'MB', { txt: 'Aplicar cada 6 a 8 h' }],
      ['enrofloxacino', '', '', 'B', { txt: 'Aplicar cada 8 h' }],
      ['ciprofloxacina', '', '', 'B', { txt: 'Aplicar cada 8 h' }],
      ['tetraciclinas', '', '', 'MB', { txt: 'Sin frecuencia indicada' }],
    ] } },
];

// Reglas generales del capítulo.
const PAT_GENERAL = [
  'Tomar muestras para cultivo y antibiograma antes de iniciar el tratamiento siempre que sea posible: sirven para reorientarlo si falla.',
  'Infección aguda: 7 a 10 días de tratamiento (no suspender antes de los 7 días, salvo azitromicina: 3 a 5 días).',
  'Infección crónica (piodermia, osteomielitis): 21 a 45 días. Próstata, huesos y piel suelen requerir 30 a 60 días.',
  'DB: dosis baja · DA: dosis alta, según la patología, la patogenicidad del germen, su localización y la toxicidad del fármaco.',
  'Eficacia in vitro esperada: MB muy buena (> 93 %) · B buena (80-93 %) · M moderada (50-79 %).',
];

// ───────────── Interpretación de las filas ─────────────
const PAT_FREC_H = { UVD: 24, DVD: 12, TVD: 8, CVD: 6 };

const Pat = (() => {
  const numTxt = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });

  function parseDosis(s) {
    if (!s) return null;
    const tramos = s.split('-').map((t) => t.trim()).filter(Boolean).map((t) => {
      const m = t.match(/^([\d.,]+)\s*(UI|mgT)?\s*(UVD|DVD|TVD|CVD)?(\?)?$/);
      if (!m) return null;
      return { v: Number(m[1].replace(',', '.')), suf: m[2] || '', fr: m[3] || '', duda: !!m[4] };
    });
    if (tramos.some((t) => !t)) return null;
    const suf = tramos[0].suf;
    const u = suf === 'UI' ? 'UI/kg' : suf === 'mgT' ? 'mg/animal' : 'mg/kg';
    const uTxt = suf === 'UI' ? 'UI/kg' : suf === 'mgT' ? 'mg totales' : 'mg/kg';
    const vals = tramos.map((t) => t.v);
    const d = [Math.min(...vals), Math.max(...vals)];
    const horas = [...new Set(tramos.filter((t) => t.fr).map((t) => PAT_FREC_H[t.fr]))].sort((a, b) => a - b);
    const f = horas.length ? 'c/' + horas.join('-') + ' h' : '';
    const iguales = new Set(tramos.map((t) => t.fr)).size === 1;
    const fmtV = (v) => (suf === 'UI' ? v.toLocaleString('es-AR') : numTxt(v));
    let txt;
    if (tramos.length === 1 || iguales) {
      txt = (d[0] === d[1] ? fmtV(d[0]) : fmtV(d[0]) + '–' + fmtV(d[1])) + ' ' + uTxt + (f ? ' c/' + horas[0] + ' h' : '');
    } else {
      txt = tramos.map((t) => fmtV(t.v) + ' ' + uTxt + (t.fr ? ' c/' + PAT_FREC_H[t.fr] + ' h' : '')).join(' – ');
    }
    return { d, u, f, txt, duda: tramos.some((t) => t.duda) };
  }

  // Normaliza una fila de la tabla.
  function fila(r, sec, via) {
    const [farm, nivel, dosis, ef, o = {}] = r;
    const p = parseDosis(dosis);
    const warns = [];
    if (o.warn) warns.push(o.warn);
    if (p && p.duda) warns.push('Frecuencia reconstruida: ' + VD + '.');
    const calcId = PAT_CALC[farm] || farm;
    const viaTxt = o.via || (via === 'oral' ? 'oral' : via === 'par' ? 'parenteral' : '');
    if (sec.sp === 'g' && farm === 'enrofloxacino' && p) {
      const porDia = p.d[1] * (24 / (parseInt((p.f.match(/(\d+) h$/) || [])[1], 10) || 24));
      if (p.d[1] > 5 || porDia > 5) warns.push(ENRO_GATO);
    }
    return {
      farm, calcId, nombre: PAT_NOMBRES[farm] || farm, nivel: nivel || '', ef: ef || '',
      txt: o.txt || (p ? p.txt : ''),
      d: p ? p.d : null, u: p ? p.u : '', f: o.f || (p ? p.f : ''),
      via: viaTxt, dur: o.dur || '', n: o.n || '', warns,
      calc: !o.nocalc && !!p && via !== 'top' && via !== 'colirio',
    };
  }

  // Todas las filas de una sección, con su clave estable (vía:índice[:componente]).
  function filas(sec) {
    const out = [];
    for (const via of Object.keys(PAT_VIAS)) {
      const lista = sec.g[via];
      if (!lista) continue;
      lista.forEach((r, i) => {
        if (r.combo) {
          const comps = r.combo.map((c, j) => ({ ...fila(c, sec, r.via ? '' : via), via: (c[4] && c[4].via) || r.via || '', key: `${via}:${i}:${j}` }));
          out.push({ combo: true, via, comps, ef: r.ef || '', viaTxt: r.via || '', n: r.n || '', key: `${via}:${i}` });
        } else out.push({ ...fila(r, sec, via), via0: via, key: `${via}:${i}` });
      });
    }
    return out;
  }

  // Busca una fila (o componente de combinación) por su clave.
  function buscar(secId, key) {
    const sec = PATOLOGIAS.find((s) => s.id === secId);
    if (!sec) return null;
    for (const r of filas(sec)) {
      if (r.combo) { const c = r.comps.find((x) => x.key === key); if (c) return { sec, r: c, combo: r }; }
      else if (r.key === key) return { sec, r };
    }
    return null;
  }

  // Preset para la calculadora de Dosis.
  function preset(sec, r, combo) {
    const extra = [];
    if (r.dur) extra.push('Duración: ' + r.dur + '.');
    if (combo) extra.push('En combinación con ' + combo.comps.filter((c) => c !== r).map((c) => c.nombre + ' (' + c.txt + ')').join(' + ') + '.');
    if (r.n) extra.push(r.n);
    extra.push(...r.warns);
    return {
      l: sec.t + (r.nivel ? ' · ' + r.nivel : ''), sp: sec.sp, d: r.d.slice(), u: r.u,
      f: r.f + (r.dur ? ', ' + r.dur : ''), v: r.via, src: 'Doti', pat: true,
      n: extra.join(' '),
    };
  }

  return { parseDosis, filas, buscar, preset };
})();
