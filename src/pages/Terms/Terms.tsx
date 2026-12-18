import LegalPage from '../../components/legal/LegalPage'
import { legalContact, legalMailto } from '../../components/legal/legalContact'

function Terms() {
  return (
    <LegalPage route="/terms" title="Condiciones del Servicio de Nexo Barber">
      <p>
        Estas Condiciones del Servicio regulan el uso de Nexo, una plataforma
        de gestión para barberías que permite administrar citas, servicios,
        barberos y otras funciones relacionadas con la operación del negocio.
      </p>

      <p>
        Nexo es operado por {legalContact.responsible}. Estas condiciones se
        aplican a las barberías, sus colaboradores y las personas que utilizan
        los servicios de reservación, según las funciones que correspondan a
        cada una.
      </p>

      <h2>1. Uso de Nexo</h2>

      <p>
        El usuario se compromete a utilizar Nexo únicamente para fines
        legítimos y relacionados con la gestión de su barbería o actividad
        profesional.
      </p>

      <p>
        El usuario es responsable de proporcionar información correcta y de
        mantener la seguridad de sus credenciales de acceso.
      </p>

      <h2>2. Gestión de citas</h2>

      <p>
        Nexo permite registrar, consultar, modificar y cancelar citas de
        clientes. La exactitud de la información capturada y la correcta
        gestión de las citas son responsabilidad del usuario.
      </p>

      <p>
        Nexo proporciona herramientas tecnológicas de gestión. Los servicios
        de barbería, sus precios, condiciones de atención, disponibilidad y
        cobro son establecidos y prestados por cada establecimiento. Nexo no
        realiza los cortes ni recibe en nombre de la barbería el pago de esos
        servicios. La barbería es responsable de informar a sus clientes y
        atender las consultas o reclamaciones sobre el servicio contratado
        con ella. Esto no limita las obligaciones propias de Nexo.
      </p>

      <h2>3. Integración con Google Calendar</h2>

      <p>
        Nexo puede ofrecer una integración opcional con Google Calendar.
        Esta función permite sincronizar citas de Nexo con un calendario de
        Google autorizado por el usuario.
      </p>

      <p>
        El usuario decide voluntariamente si desea conectar su cuenta de
        Google y puede revocar dicha autorización cuando lo considere
        necesario.
      </p>

      <p>
        El funcionamiento de esta integración también depende de la
        disponibilidad y operación de los servicios proporcionados por
        Google.
      </p>

      <h2>4. Notificaciones por WhatsApp</h2>

      <p>
        Cuando la integración esté habilitada para una barbería, Nexo podrá
        enviar avisos de registro, recordatorios y mensajes relacionados con
        la confirmación, modificación o cancelación de citas mediante
        WhatsApp Business. El usuario de la barbería es responsable de
        proporcionar números correctos, informar a sus clientes, obtener su
        autorización previa para recibir estos mensajes y respetar sus
        solicitudes de dejar de recibirlos.
      </p>
      <p>
        Los clientes pueden solicitar que se suspendan los mensajes por
        WhatsApp contactando a su barbería o a Nexo. Esto no impide agendar
        citas por otros medios. Si un mensaje no llega o no es respondido,
        la cita conserva el estado que figure en la agenda de Nexo, salvo
        que la barbería o el cliente hayan completado una modificación o
        cancelación válida. La disponibilidad de los mensajes depende
        también de Meta y de la conexión del destinatario.
      </p>
      <p>
        Los cargos por mensajería que correspondan a la barbería serán los
        acordados con Nexo conforme al servicio contratado. El uso de
        WhatsApp está sujeto a las condiciones y políticas de Meta.
      </p>

      <h2>5. Disponibilidad del servicio</h2>

      <p>
        Nexo busca mantener la plataforma disponible y funcionando
        correctamente; sin embargo, pueden existir interrupciones por
        mantenimiento, actualizaciones, fallas técnicas o servicios de
        terceros.
      </p>

      <p>
        No se ofrece una garantía de disponibilidad ininterrumpida. Ante
        incidencias, Nexo procurará restablecer las funciones afectadas y
        comunicar las interrupciones relevantes a las barberías por los
        medios de contacto disponibles. Cada establecimiento debe contar con
        un procedimiento alternativo para consultar y gestionar su agenda
        cuando la plataforma o sus integraciones no estén disponibles.
        Esto no excluye las obligaciones de Nexo ni los derechos de los
        usuarios respecto del servicio contratado.
      </p>

      <h2>6. Servicios de terceros</h2>

      <p>
        Nexo utiliza servicios tecnológicos de terceros para proporcionar
        algunas de sus funciones. El uso de estos servicios puede estar
        sujeto también a sus propias políticas y condiciones.
      </p>

      <p>
        Nexo depende de servicios de infraestructura, autenticación,
        calendario y mensajería, incluidos Supabase, Cloudflare, Google y
        Meta, según corresponda. Los cambios, interrupciones o restricciones
        de estos servicios pueden afectar determinadas funciones. Nexo
        atenderá las incidencias dentro de su ámbito de actuación y
        conservará la responsabilidad por las obligaciones que le correspondan
        en la selección, configuración y uso de estos proveedores.
      </p>

      <h2>7. Responsabilidad del usuario</h2>

      <p>
        El usuario es responsable del uso que realice de la plataforma, de la
        información que registre y de mantener actualizados sus datos,
        servicios, horarios y disponibilidad.
      </p>

      <p>
        Cada establecimiento debe asignar accesos individuales y permisos
        acordes con las funciones de sus colaboradores, mantener las
        credenciales bajo resguardo, solicitar la baja de los accesos que ya
        no sean necesarios y comunicar a Nexo cualquier sospecha de uso no
        autorizado. No se deben compartir contraseñas, acceder a datos de
        otras barberías sin autorización ni utilizar la plataforma para
        comunicaciones no consentidas.
      </p>

      <h2>8. Tratamiento de datos personales y obligaciones de las partes</h2>

      <p>
        Cuando la barbería decide qué información de sus clientes recopilar
        y para qué utilizarla en la prestación de sus servicios, le
        corresponde actuar como responsable de ese tratamiento. Nexo
        actúa como encargado en la medida en que trate tales datos por
        cuenta de la barbería y conforme a sus instrucciones lícitas.
        Nexo es responsable de los tratamientos cuyos fines determina
        directamente, como los necesarios para su propia administración
        y relación con las personas usuarias. Las funciones reales de cada
        parte determinan sus obligaciones conforme a la legislación aplicable.
      </p>
      <p>
        La barbería deberá poner a disposición de sus clientes el aviso de
        privacidad correspondiente, procurar que los datos sean correctos,
        recabar los consentimientos que procedan y atender los derechos de
        las personas titulares. Nexo tratará los datos que reciba por cuenta
        de la barbería únicamente para los fines e instrucciones
        autorizados, mantendrá las medidas de seguridad y confidencialidad
        aplicables, y colaborará en la atención de solicitudes relacionadas
        con la información que procese. No se autoriza comercializar los
        datos personales de los clientes.
      </p>

      <h2>9. Seguridad e incidentes</h2>

      <p>
        Nexo y cada establecimiento adoptarán y mantendrán las medidas de
        seguridad y confidencialidad que legalmente les correspondan. Ninguna
        plataforma puede garantizar la ausencia total de incidentes de
        seguridad. Si se detecta un acceso no autorizado, pérdida,
        divulgación indebida u otro incidente que afecte datos o servicios,
        las partes deberán cooperar en su investigación, contención y
        corrección, preservar la información necesaria para esclarecerlo y
        evitar agravar el riesgo.
      </p>
      <p>
        Cuando Nexo tenga conocimiento de una vulneración que afecte datos
        tratados por cuenta de una barbería, le informará sin demora indebida
        y le proporcionará la información disponible para que pueda cumplir
        sus obligaciones. Cuando Nexo actúe como responsable, realizará las
        notificaciones a las personas afectadas que exija la ley, de forma
        inmediata en los casos legalmente previstos. Cada parte mantendrá
        sus obligaciones de colaboración y notificación.
      </p>
      <p>
        Los incidentes o sospechas de uso indebido pueden reportarse en
        {' '}<a href={legalMailto('Reporte de seguridad de Nexo')}>{legalContact.email}</a>.
        No incluyas contraseñas, tokens ni datos confidenciales innecesarios
        en el reporte inicial.
      </p>

      <h2>10. Alcance de la responsabilidad</h2>

      <p>
        En la medida permitida por la legislación aplicable, cada parte
        responderá por los incumplimientos y daños que legalmente le sean
        imputables. Nexo no asumirá responsabilidad por daños causados
        exclusivamente por actos ajenos a su ámbito de actuación, por
        incumplimientos de la barbería o por acontecimientos de fuerza
        mayor, en la medida en que no haya contribuido a su causación y la
        ley no le atribuya responsabilidad.
      </p>
      <p>
        La intervención de terceros o la ocurrencia de un ataque
        informático no excluye por sí misma la responsabilidad de Nexo.
        Estas condiciones no eximen a ninguna parte de sus obligaciones
        legales, de la responsabilidad por sus propios incumplimientos ni
        de las responsabilidades que no puedan limitarse por ley. Tampoco
        restringen los derechos irrenunciables de consumidores o titulares
        de datos personales, ni impiden presentar reclamaciones ante las
        autoridades competentes.
      </p>

      <h2>11. Suspensión o terminación</h2>

      <p>
        El acceso a Nexo podrá limitarse o suspenderse cuando exista uso
        indebido de la plataforma, incumplimiento de estas condiciones,
        riesgos de seguridad o cuando sea necesario proteger la operación del
        servicio.
      </p>

      <p>
        Cuando sea posible y no exista un riesgo inmediato, Nexo informará
        el motivo de una suspensión al establecimiento y las acciones
        necesarias para resolverla. La suspensión o terminación no
        extingue las obligaciones de protección de datos ni los derechos
        que subsistan. La entrega, devolución o eliminación de la información
        se atenderá conforme al acuerdo aplicable y a las obligaciones legales.
      </p>

      <h2>12. Cambios en el servicio</h2>

      <p>
        Nexo puede incorporar o ajustar funcionalidades conforme evolucione
        la plataforma, respetando las condiciones del servicio contratado
        y los derechos que correspondan a las personas usuarias. Las
        modificaciones sustanciales que afecten las condiciones acordadas
        se comunicarán previamente y se obtendrá la aceptación cuando
        resulte necesaria.
      </p>

      <p>
        Estas Condiciones del Servicio también podrán actualizarse. La fecha de
        la última actualización se mostrará al inicio de esta página.
      </p>

      <h2>13. Privacidad</h2>

      <p>
        El tratamiento de información personal y de los datos relacionados
        con integraciones de terceros se describe en la <a href="/privacy">Política de Privacidad</a>
        de Nexo. Las instrucciones para solicitar la eliminación de información
        se encuentran en <a href="/eliminacion-de-datos">Eliminación de datos</a>.
      </p>

      <h2>14. Contacto</h2>

      <p>
        Para consultas relacionadas con estas Condiciones del Servicio puedes
        comunicarte al correo:
      </p>

      <p>
        <a href={legalMailto('Consulta sobre las condiciones del servicio')}>{legalContact.email}</a>
      </p>
    </LegalPage>
  )
}

export default Terms
