import LegalPage from '../../components/legal/LegalPage'
import { legalContact, legalMailto } from '../../components/legal/legalContact'

export default function DataDeletion() {
  return (
    <LegalPage route="/eliminacion-de-datos" title="Eliminación de datos personales">
      <p>
        Si utilizas Nexo Barber o has reservado una cita en una barbería que
        utiliza nuestra plataforma, puedes solicitar la eliminación de tus
        datos personales. No necesitas iniciar sesión para hacerlo.
      </p>

      <div className="nexo-legal__contact">
        <p><strong>Solicitar la eliminación de tus datos</strong></p>
        <p>Envía un correo a <a href={legalMailto('Solicitud de eliminación de datos')}>{legalContact.email}</a>.</p>
        <a className="nexo-legal__action" href={legalMailto('Solicitud de eliminación de datos')}>
          Enviar solicitud por correo
        </a>
      </div>

      <h2>1. Qué incluir en tu solicitud</h2>
      <ul>
        <li>Tu nombre y un correo u otro medio de contacto para recibir respuesta.</li>
        <li>Si eres cliente, el nombre de la barbería y los datos que ayuden a localizar tu cita, como la fecha aproximada o el teléfono que registraste.</li>
        <li>Si tienes una cuenta de Nexo, el correo asociado a ella.</li>
        <li>Qué datos deseas eliminar o si solicitas la eliminación de tu cuenta completa.</li>
      </ul>
      <p>
        No envíes contraseñas, datos de tarjetas ni documentos de identidad
        en el primer mensaje.
      </p>

      <h2>2. Cómo se atiende la solicitud</h2>
      <ol>
        <li>Recibiremos tu solicitud por correo y revisaremos la información necesaria para localizar tus datos.</li>
        <li>Te indicaremos cómo acreditar tu identidad o representación de forma segura, para evitar que otra persona solicite eliminar tus datos.</li>
        <li>Verificaremos qué información puede eliminarse y, si corresponde, coordinaremos el trámite con la barbería responsable.</li>
        <li>Te comunicaremos la resolución y las acciones realizadas. Si existen datos que deban conservarse, te explicaremos los motivos.</li>
      </ol>
      <p>
        El trámite es manual. Se aplicarán los plazos previstos por la
        legislación mexicana de protección de datos personales. Podrá requerirse
        conservar cierta información por obligaciones legales, seguridad,
        reclamaciones o integridad temporal de respaldos.
      </p>

      <h2>3. Datos de las integraciones</h2>
      <p>
        Si tienes Google Calendar conectado, también puedes revocar el acceso
        desde las <a href="https://myaccount.google.com/connections">conexiones de tu cuenta de Google</a>
        {' '}y solicitar a Nexo la eliminación de las credenciales almacenadas.
        Las copias de eventos que existan en Google podrán requerir acciones
        adicionales en tu propio calendario.
      </p>
      <p>
        Puedes solicitar la eliminación de información de WhatsApp o Meta
        almacenada por Nexo, incluidos los registros de mensajes y respuestas
        asociados a tus citas, cuando proceda. La solicitud no elimina copias
        almacenadas independientemente por WhatsApp, otros destinatarios o en
        tu dispositivo.
      </p>

      <h2>4. Dejar de recibir mensajes</h2>
      <p>
        Si solo deseas dejar de recibir avisos por WhatsApp, solicita la
        suspensión a tu barbería o a
        {' '}<a href={legalMailto('Solicitud de dejar de recibir mensajes de WhatsApp')}>{legalContact.email}</a>.
        Esto no cancela por sí solo tu cita ni elimina tu cuenta.
      </p>

      <h2>5. Más información</h2>
      <p>
        Consulta nuestra <a href="/privacy">Política de Privacidad</a> para
        conocer las finalidades del tratamiento, tus derechos ARCO y demás
        opciones de privacidad. Para dar seguimiento a una solicitud existente,
        responde al mismo correo del trámite.
      </p>
    </LegalPage>
  )
}
