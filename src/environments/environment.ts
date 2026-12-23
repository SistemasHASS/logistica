export const environment = {
  production: false,
  // Ambiente de despliegue que este build representa en AppDeployments.
  deployEnvironment: 'production', // 'development' | 'qas' | 'production'  appVersion: '10.0.3', // se reemplaza automáticamente

  updateMode: 'AUTO',      // 'AUTO' | 'MANUAL' | 'DISABLED'
  showUpdateModal: true,   // true | false
  //versionControlApi: 'LOGISTICA', // 'LOGISTICA' | 'MAESTRA' (default; override runtime en localStorage)
  versionControlApi: 'MAESTRA', // 'LOGISTICA' | 'MAESTRA' (default; override runtime en localStorage)
  baseUrl: 'https://apilogistica.agroapps.net:7018',
  // baseUrl: 'http://localhost:5213',
  apiMaestra: 'https://apimaestra.agroapps.net:7003',
  // Portal de documentación (botón Ayuda). En dev apunta al subsitio publicado en QAS.
  docsUrl: 'https://logistica.agroapps.net:7019/documentacion'
};
