# ENTREGA – Sistema de Reservas Aurora Dining

## 1. Repositorio público
- URL del repositorio: **(completar con enlace público antes de exportar)**.
- Rama principal: `main`.
- Commit final recomendado: `git tag entrega-final`.

## 2. Capturas obligatorias
Inserta o referencia las capturas antes de exportar a PDF:
1. Calendario (vista semanal) mostrando reservas multicolor.
2. Formulario de nueva reserva validado.
3. Dashboard con tarjetas + notificaciones en tiempo real.
4. Gestión de mesas (ABM).
5. Historial de clientes + puntos acumulados.

> Consejo: usa `docs/screenshots/` para almacenar imágenes y enlázalas con Markdown: `![Calendario](./screenshots/calendario.png)`.

## 3. Pasos para generar el PDF
1. Actualiza este archivo con el enlace del repositorio y agrega las capturas.
2. Ejecuta:
   ```bash
   npm run print:entrega
   ```
3. Se generará `docs/ENTREGA.pdf`, listo para compartir.

## 4. Checklist rápida
- [ ] Tests unitarios y e2e en verde.
- [ ] `docker compose up -d` levanta frontend, backend, db y mailhog.
- [ ] Seeds ejecutados (`make seed`).
- [ ] Correo de confirmación visible en MailHog.
- [ ] Intento de doble reserva devuelve 409.
- [ ] Dashboard recibe eventos en tiempo real.
