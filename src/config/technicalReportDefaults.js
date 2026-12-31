export const TECHNICAL_REPORTS_STORAGE_KEY = 'seryver:technical-reports:v1';

export const REPORT_TYPES = [
  { id: 'instalacion', label: 'Instalación de Portón Seccional', title: 'INFORME TÉCNICO DE INSTALACIÓN DE PORTÓN SECCIONAL', prefix: 'SG-IT' },
  { id: 'mantenimiento_preventivo', label: 'Mantenimiento Preventivo', title: 'INFORME TÉCNICO DE MANTENIMIENTO PREVENTIVO', prefix: 'SG-MP' },
  { id: 'mantenimiento_correctivo', label: 'Mantenimiento Correctivo / Reparación', title: 'INFORME TÉCNICO DE MANTENIMIENTO CORRECTIVO', prefix: 'SG-MC' }
];

export const SERVICE_TYPES = [
  'Instalación Nueva',
  'Desmontaje e Instalación',
  'Mantenimiento Preventivo',
  'Mantenimiento Correctivo',
  'Automatización de Portón Existente'
];

export const QUICK_DEFECT_PRESETS = [
  {
    zona: 'Portón antiguo',
    imperfeccion: 'Corrosión severa en base, pintura desprendida y deformación.',
    nivel: 'Alta',
    accion: 'Desmontado (EV-01). Disposición según cliente.'
  },
  {
    zona: 'Jamba derecha',
    imperfeccion: 'Desprendimiento de concreto en esquina, tarrajeo irregular y fisura.',
    nivel: 'Media',
    accion: 'Previo al montaje (EV-02). Fijación en concreto sano.'
  },
  {
    zona: 'Muro interior',
    imperfeccion: 'Humedad ascendente y salitre en encuentro con el piso.',
    nivel: 'Media',
    accion: 'Obra civil previa (EV-02). Resane a cargo del cliente.'
  },
  {
    zona: 'Piso / vereda',
    imperfeccion: 'Desnivel leve de concreto en el ingreso al garaje.',
    nivel: 'Baja',
    accion: 'Compensado con burlete inferior de caucho.'
  },
  {
    zona: 'Toma eléctrica',
    imperfeccion: 'Punto 220V sin estabilizador dedicado.',
    nivel: 'Baja',
    accion: 'Se recomienda estabilizador a cargo del cliente.'
  },
  {
    zona: 'Dintel / viga',
    imperfeccion: 'Tarrajeo desnivelado o fisuras superficiales en dintel.',
    nivel: 'Media',
    accion: 'Registrado antes de fijación. Se usaron anclajes reforzados.'
  }
];

export const EVIDENCE_STAGES = ['Antes', 'Inspección', 'Proceso', 'Después', 'Técnico', 'Adicional'];

const formatNowDate = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatNowDateTime = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} — ${hh}:${min} h`;
};

export function generateReportNumber(reportTypeId = 'instalacion') {
  const typeObj = REPORT_TYPES.find(t => t.id === reportTypeId) || REPORT_TYPES[0];
  const year = new Date().getFullYear();
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  return `${typeObj.prefix}-${year}-${seq}`;
}

export function createBlankTechnicalReport(reportTypeId = 'instalacion') {
  const isMaintenance = reportTypeId !== 'instalacion';
  const today = formatNowDate();
  const nowDT = formatNowDateTime();

  return {
    id: crypto.randomUUID(),
    reportTypeId,
    numero: generateReportNumber(reportTypeId),
    revision: 'Rev. 01',
    fechaEmision: today,
    empresa: {
      razonSocial: 'Seryver G&G S.A.C.',
      ruc: '20614510421',
      eslogan: 'Portones Automáticos y estructuras metálicas',
      responsableTecnico: '',
      telefonos: '928 848 576 / 902 874 946',
      correoWeb: 'seryvergg.com · wa.me/902874946',
      tecnicosCampo: '',
      firmanteNombre: 'Santos Ysabel Godos Peña',
      firmanteCargo: 'Gerente General — Seryver G&G S.A.C.',
      firmanteTel: '902 874 946'
    },
    cliente: {
      nombre: '',
      dniRuc: '',
      contactoTelefono: '',
      refCotizacion: '',
      inicioObra: nowDT,
      terminoEntrega: nowDT,
      lugarInstalacion: '',
      lugarReferencia: '',
      tipoServicio: isMaintenance ? 'Mantenimiento Preventivo' : 'Desmontaje e Instalación'
    },
    verificacionVano: [
      { id: 'v1', parametro: 'Ancho libre de vano', medicion: '', estado: 'CONFORME', observacion: 'Apto para panel estándar.' },
      { id: 'v2', parametro: 'Altura libre de vano', medicion: '', estado: 'CONFORME', observacion: 'Uniforme bajo viga de dintel.' },
      { id: 'v3', parametro: 'Espacio libre de dintel', medicion: '', estado: 'CONFORME', observacion: 'Apto para eje de torsión y riel central.' },
      { id: 'v4', parametro: 'Mochetas / Jambas', medicion: 'Izq.: 0.15 m | Der.: 0.15 m', estado: 'CONFORME', observacion: 'Concreto apto para anclaje.' },
      { id: 'v5', parametro: 'Profundidad de techo', medicion: '', estado: 'CONFORME', observacion: 'Sin vigas ni obstrucciones.' },
      { id: 'v6', parametro: 'Nivel de piso / umbral', medicion: 'Nivelado', estado: 'CONFORME', observacion: 'Cierre uniforme del burlete.' },
      { id: 'v7', parametro: 'Punto eléctrico', medicion: '220V / 60Hz', estado: 'CONFORME', observacion: 'Requiere estabilizador de voltaje.' }
    ],
    imperfecciones: [],
    trabajos: isMaintenance
      ? [
          { id: 't1', componente: 'Inspección general', especificacion: 'Revisión de estructura, rieles, bisagras, rodillos y cables de acero.', serieLote: 'N/A', cantidad: '1 serv.' },
          { id: 't2', componente: 'Lubricación y ajuste', especificacion: 'Lubricación de rodillos, resortes de torsión y reajuste de pernería.', serieLote: 'Estándar', cantidad: '1 glb.' },
          { id: 't3', componente: 'Calibración de motor', especificacion: 'Regulación de límites de apertura/cierre, fuerza y prueba de reversión.', serieLote: 'N/A', cantidad: '1 serv.' }
        ]
      : [
          { id: 't1', componente: 'Desmontaje previo', especificacion: 'Retiro completo de portón metálico manual antiguo y herrajes.', serieLote: 'N/A', cantidad: '1 serv.' },
          { id: 't2', componente: 'Paneles seccionales', especificacion: 'Aislados acabado madera/liso según medida de vano.', serieLote: '', cantidad: '1 juego' },
          { id: 't3', componente: 'Motor de techo', especificacion: 'Motor de techo con riel central, luz LED y destrabe manual.', serieLote: '', cantidad: '1 und.' },
          { id: 't4', componente: 'Guiado y torsión', especificacion: 'Rieles galvanizados, bisagras, rodillos, cables y eje de torsión.', serieLote: 'Estándar', cantidad: '1 kit' },
          { id: 't5', componente: 'Control de acceso', especificacion: 'Controles remotos inalámbricos + teclado exterior.', serieLote: '', cantidad: '2 + 1' },
          { id: 't6', componente: 'Sellado y fijación', especificacion: 'Pernos de expansión, soportes, burletes y sellador perimetral.', serieLote: 'N/A', cantidad: '1 glb.' }
        ],
    evidencias: [
      { id: 'ev1', codigo: 'EV-01', etapa: 'Antes', titulo: 'Portón Antiguo / Estado Inicial (Antes)', fechaHora: '', gps: '', ubicacion: '', descripcion: 'Estado inicial previo al inicio de trabajos.', foto: null },
      { id: 'ev2', codigo: 'EV-02', etapa: 'Inspección', titulo: 'Imperfecciones del Vano / Hallazgos', fechaHora: '', gps: '', ubicacion: '', descripcion: 'Registro de jambas, piso, muros o condiciones previas.', foto: null },
      { id: 'ev3', codigo: 'EV-03', etapa: 'Después', titulo: 'Portón Seccional Concluido (Después)', fechaHora: '', gps: '', ubicacion: '', descripcion: 'Instalación concluida: paneles nivelados, remates sellados y cierre inferior ajustado.', foto: null },
      { id: 'ev4', codigo: 'EV-04', etapa: 'Técnico', titulo: 'Motor y Herrajes Interiores', fechaHora: '', gps: '', ubicacion: '', descripcion: 'Anclaje interior concluido: rieles galvanizados, eje de torsión y motor de techo.', foto: null }
    ],
    controlCalidad: [
      { id: 'q1', item: 'Nivelación y anclaje de rieles en concreto sano', resultado: 'CONFORME', observacion: 'Plomo verificado; sin vibraciones.' },
      { id: 'q2', item: 'Balanceo manual del portón y tensión de resortes', resultado: 'CONFORME', observacion: 'Estable a media altura sin motor.' },
      { id: 'q3', item: 'Desplazamiento suave de rodillos y bisagras', resultado: 'CONFORME', observacion: 'Sin roces ni ruidos anómalos.' },
      { id: 'q4', item: 'Fijación de motor de techo y riel central', resultado: 'CONFORME', observacion: 'Soportes metálicos rígidos.' },
      { id: 'q5', item: 'Regulación de límites de apertura y cierre', resultado: 'CONFORME', observacion: 'Sellado uniforme del burlete.' },
      { id: 'q6', item: 'Reversión automática ante obstáculo', resultado: 'CONFORME', observacion: 'Prueba de seguridad operativa.' },
      { id: 'q7', item: 'Programación de controles y teclado exterior', resultado: 'CONFORME', observacion: 'Probados junto con el cliente.' },
      { id: 'q8', item: 'Destrabe manual de emergencia y limpieza final', resultado: 'CONFORME', observacion: 'Inducción dada; área despejada.' }
    ],
    observacionesCliente: '',
    clausulaConformidad: 'Mediante la firma al pie, el cliente recibe conforme el portón seccional operativo y toma conocimiento de las imperfecciones previas registradas en la Sección 3 y evidenciadas en la Sección 6.',
    firmaEmpresa: null,
    firmaCliente: null,
    fechaFirma: today,
    updatedAt: new Date().toISOString()
  };
}
