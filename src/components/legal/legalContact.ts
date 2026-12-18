// Datos de contacto del responsable de Nexo Barber.
export const legalContact = {
  responsible: 'Laura Paulina Parra Rojo',
  address: 'Av. Juárez #880, colonia Barrio Viejo, C.P. 31532, Cuauhtémoc, Chihuahua, México',
  email: 'admin@nexobarber.app',
  revisionDate: '18 de diciembre de 2026',
}

export function legalMailto(subject: string) {
  return `mailto:${legalContact.email}?subject=${encodeURIComponent(subject)}`
}
