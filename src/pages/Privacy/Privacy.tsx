import LegalPage from '../../components/legal/LegalPage'
import { legalContact, legalMailto } from '../../components/legal/legalContact'

export default function Privacy() {
  return (
    <LegalPage route="/privacy" title="Política de Privacidad de Nexo Barber">
      <p>
        Este aviso de privacidad integral explica cómo Nexo Barber trata
        información personal al proporcionar su plataforma de gestión de citas,
        servicios, barberos y horarios, así como sus integraciones con Google
        Calendar y WhatsApp Business cuando están habilitadas.
      </p>

      <h2>1. Identidad y domicilio del responsable</h2>
      <div className="nexo-legal__contact">
        <p><strong>{legalContact.responsible}</strong>, quien opera Nexo Barber.</p>
        <p>{legalContact.address}.</p>
        <p>Contacto de privacidad: <a href={legalMailto('Solicitud de privacidad')}>{legalContact.email}</a></p>
      </div>
      <p>
        Nexo es responsable de los datos que trata para su propia administración,
        seguridad, soporte y relación con los usuarios. Respecto de las citas y
        datos de clientes que las barberías administran para sus propios
        servicios, la barbería determina sus finalidades y Nexo actúa como
        encargado cuando procesa esos datos siguiendo sus instrucciones.
      </p>

      <h2>2. Información que procesa Nexo Barber</h2>
      <ul>
        <li>Datos de identificación y contacto de usuarios, barberos y clientes, incluidos nombre, correo y teléfono cuando corresponda.</li>
        <li>Información de cuenta, perfil, acceso, permisos y actividad necesaria para administrar y proteger el servicio.</li>
        <li>Datos de citas: barbería, barbero, servicio, fecha, hora, precio, estado y otros datos necesarios para gestionar la reservación.</li>
        <li>Servicios ofrecidos, horarios, disponibilidad y datos comerciales necesarios para operar la barbería.</li>
        <li>Datos que las personas decidan publicar, como fotografías de trabajos, imágenes de perfil y reseñas, según las funciones habilitadas.</li>
        <li>Información técnica de integraciones autorizadas, mensajes y respuestas vinculados con citas, según se explica en este aviso.</li>
      </ul>
      <p>
        Nexo no solicita datos personales sensibles como parte del flujo habitual
        de reserva. No se deben introducir datos de salud, identificaciones
        oficiales, contraseñas ni datos de tarjetas en los campos de citas o
        mensajes de atención.
      </p>

      <h2>3. Finalidades del tratamiento</h2>
      <p>Las finalidades necesarias para prestar el servicio incluyen:</p>
      <ul>
        <li>Registrar y administrar cuentas, citas, servicios, precios y disponibilidad.</li>
        <li>Organizar agendas y permitir a las barberías operar y atender solicitudes de sus clientes.</li>
        <li>Brindar soporte, proteger la plataforma y atender obligaciones legales y administrativas aplicables.</li>
      </ul>
      <p>
        Las funciones opcionales que requieren autorización según corresponda
        incluyen la conexión con Google Calendar, los avisos por WhatsApp
        Business y la publicación voluntaria de reseñas o contenido. Rechazar
        estas funciones opcionales no impide utilizar la gestión básica de citas.
        Nexo no vende información personal ni la utiliza para publicidad dirigida.
      </p>

      <h2>4. Información de Google a la que accede Nexo Barber</h2>
      <p>
        La conexión con Google Calendar es opcional. Nexo solamente accede a
        información de Google cuando el usuario conecta su cuenta y autoriza
        expresamente el acceso solicitado mediante la pantalla de consentimiento
        de Google.
      </p>
      <p>
        Nexo solicita permiso para acceder a eventos de Google Calendar en
        calendarios propiedad del usuario. Este acceso permite consultar la
        información necesaria de los eventos y crear, actualizar o eliminar
        eventos relacionados con las citas administradas desde Nexo.
      </p>

      <h2>5. Cómo utiliza Nexo los datos de Google Calendar</h2>
      <p>
        Los datos obtenidos mediante Google Calendar se utilizan exclusivamente
        para proporcionar la sincronización de agenda solicitada por el usuario.
        Cuando una cita de Nexo se crea, modifica o cancela, la plataforma puede
        crear, actualizar o eliminar el evento correspondiente en el calendario
        conectado. Nexo no utiliza estos datos para publicidad, marketing
        dirigido, perfiles publicitarios, evaluación crediticia ni venta de
        información.
      </p>

      <h2>6. Información de autorización de Google</h2>
      <p>
        Para mantener activa la integración, Nexo puede almacenar información
        de autorización OAuth y los tokens necesarios para realizar exclusivamente
        las operaciones autorizadas por el usuario. Nexo no solicita ni almacena
        la contraseña de su cuenta de Google.
      </p>

      <h2>7. Notificaciones y respuestas por WhatsApp</h2>
      <p>
        Cuando una barbería tenga habilitada la integración y el destinatario haya
        autorizado recibir mensajes, Nexo podrá utilizar WhatsApp Business de
        Meta para enviar avisos de registro de citas, recordatorios y mensajes
        relacionados con confirmaciones, cambios o cancelaciones. Algunas
        funciones pueden estar disponibles inicialmente en modalidad de prueba.
      </p>
      <p>
        Para proporcionar esta función podremos procesar el número del
        destinatario, nombre, barbería, barbero, servicio, fecha y hora de cita
        cuando sean necesarios para el mensaje, así como identificadores de
        mensajes, estados de envío o entrega y respuestas relacionadas con la
        reservación. La información pertinente podrá comunicarse a la barbería
        para gestionar la cita. El tratamiento por WhatsApp también está sujeto a
        sus propias condiciones y política de privacidad.
      </p>
      <p>
        El destinatario podrá retirar su autorización o pedir que cesen los
        mensajes mediante su barbería o escribiendo a
        {' '}<a href={legalMailto('Solicitud de dejar de recibir mensajes de WhatsApp')}>{legalContact.email}</a>.
        La solicitud de dejar de recibir mensajes no cancela por sí sola una cita.
      </p>

      <h2>8. Almacenamiento y seguridad de la información</h2>
      <p>
        Nexo utiliza infraestructura tecnológica y medidas técnicas y
        administrativas destinadas a proteger la información contra el acceso,
        modificación, divulgación o uso no autorizado, y a limitar el acceso a
        los componentes necesarios para prestar el servicio.
      </p>
      <p>
        Las credenciales y tokens de las integraciones no se incluyen en código
        público ni se proporcionan directamente a los clientes de las barberías.
      </p>

      <p>
        Si ocurre una vulneración de seguridad, Nexo adoptará medidas
        para contenerla, evaluar su alcance y reducir sus consecuencias.
        Cuando actúe como responsable y la vulneración afecte
        significativamente los derechos de las personas titulares,
        realizará la notificación inmediata prevista por la legislación
        aplicable. Cuando trate información por cuenta de una barbería,
        le informará del incidente sin demora indebida y colaborará con
        ella en las acciones y notificaciones que correspondan.
      </p>
      <p>
        Para reportar un incidente de privacidad o seguridad puedes
        comunicarte a
        {' '}<a href={legalMailto('Reporte de privacidad o seguridad')}>{legalContact.email}</a>.
        No envíes contraseñas ni credenciales por correo.
      </p>

      <h2>9. Compartición y transferencia de información</h2>
      <p>
        Nexo no vende, alquila ni comercializa información personal ni datos
        obtenidos de las APIs de Google. Para prestar sus servicios puede
        utilizar proveedores como Supabase (datos y autenticación), Cloudflare
        (alojamiento y entrega de la plataforma), Google (calendario autorizado)
        y Meta (WhatsApp Business). Estos servicios pueden procesar información
        en México o en otros países.
      </p>
      <p>
        El procesamiento y las comunicaciones de datos se limitan a lo necesario
        para las funciones descritas, la operación y seguridad de la plataforma
        y el cumplimiento de obligaciones aplicables. Se solicitará el
        consentimiento cuando sea exigible. Nexo no transfiere datos obtenidos
        de Google a plataformas publicitarias, corredores de datos ni
        revendedores de información.
      </p>

      <h2>10. Uso limitado de los datos de Google</h2>
      <p>
        Nexo limita la utilización de datos obtenidos mediante las APIs de Google
        a las funciones visibles de Google Calendar que el usuario solicite y
        autorice. Nexo no utiliza estos datos para desarrollar, mejorar o entrenar
        modelos generalizados de inteligencia artificial o aprendizaje automático.
      </p>
      <p>
        El uso y la transferencia de información recibida de las APIs de Google
        se rigen por la <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>,
        incluidos sus requisitos de uso limitado (Limited Use).
      </p>

      <h2>11. Conservación y eliminación de información</h2>
      <p>
        Nexo conserva la información durante el tiempo necesario para prestar el
        servicio, mantener su seguridad y cumplir las obligaciones aplicables.
        Cuando corresponda, la información será bloqueada, eliminada o
        anonimizada. La conservación temporal de ciertos datos puede ser
        necesaria por obligaciones legales, atención de reclamaciones,
        seguridad o integridad de respaldos.
      </p>
      <p>
        Las solicitudes de eliminación se atienden mediante el procedimiento
        descrito en <a href="/eliminacion-de-datos">Eliminación de datos</a>.
      </p>

      <h2>12. Desconexión de Google Calendar</h2>
      <p>
        El usuario puede desconectar Google Calendar desde Nexo cuando la opción
        esté habilitada o revocar el acceso directamente desde la
        {' '}<a href="https://myaccount.google.com/connections">configuración de conexiones de su cuenta de Google</a>.
        La revocación impide nuevas operaciones con esa autorización.
      </p>
      <p>
        También puede solicitar la eliminación de las credenciales almacenadas
        por Nexo. Desconectar la integración no elimina automáticamente eventos
        que ya existen en su calendario ni otras copias en servicios externos.
      </p>

      <h2>13. Derechos ARCO, revocación y limitación de uso</h2>
      <p>
        La persona titular o su representante puede solicitar acceso,
        rectificación, cancelación u oposición al tratamiento de sus datos
        personales (derechos ARCO), revocar su consentimiento cuando proceda
        o solicitar una limitación del uso o divulgación de sus datos.
      </p>
      <p>
        Envía tu solicitud a <a href={legalMailto('Solicitud de derechos ARCO')}>{legalContact.email}</a>,
        indicando tu nombre, un medio para recibir respuesta, el derecho que
        deseas ejercer, los datos a los que se refiere la solicitud cuando
        corresponda y la información que facilite localizarlos. Se te indicará
        cómo acreditar tu identidad o representación de forma segura y, para
        una rectificación, qué documentación de apoyo se requiere.
      </p>
      <p>
        Las solicitudes serán atendidas en los términos y plazos previstos por
        la Ley Federal de Protección de Datos Personales en Posesión de los
        Particulares. Si la barbería es responsable de los datos, Nexo
        colaborará con ella para tramitar la solicitud que le corresponda.
        Puedes consultar el procedimiento en <a href="/eliminacion-de-datos">Eliminación de datos</a>.
      </p>

      <h2>14. Datos de los clientes de las barberías</h2>
      <p>
        Las barberías pueden registrar información de sus clientes para
        administrar citas y proporcionar sus servicios. Cada barbería debe
        informar a sus clientes del tratamiento, obtener las autorizaciones
        correspondientes y utilizar los datos conforme a la normativa
        aplicable. Los clientes pueden contactar a su barbería o a Nexo para
        ejercer sus derechos.
      </p>

      <h2>15. Cambios a esta política</h2>
      <p>
        Esta política podrá actualizarse cuando cambien las funciones,
        integraciones, prácticas de tratamiento o requisitos aplicables.
        Las versiones actualizadas se publicarán en esta página, identificadas
        por su fecha. Cuando corresponda, se informarán los cambios por los
        medios de contacto disponibles y se solicitará un nuevo consentimiento.
      </p>

      <h2>16. Contacto</h2>
      <p>
        Para consultas de privacidad, solicitudes de derechos o eliminación de
        información, comunícate a
        {' '}<a href={legalMailto('Consulta de privacidad')}>{legalContact.email}</a>.
        Consulta también las <a href="/terms">Condiciones del Servicio</a>.
      </p>
    </LegalPage>
  )
}
