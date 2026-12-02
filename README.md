# V-alk · Ecommerce

Sitio estático (HTML + CSS + JS, sin dependencias ni compilación).

## Ver el sitio (con servidor de pruebas)
```bash
cd web
python3 server.py
# → http://localhost:8765            tienda
# → http://localhost:8765/admin.html panel (o Mi cuenta → admin@valk.co / valk2026)
# → http://IP-del-equipo:8765        desde celulares u otros equipos en la misma WiFi
```
`server.py` (solo Python, sin instalar nada) sirve el sitio y **comparte cuentas y pedidos** entre
navegadores y dispositivos: se guardan en `.datos-pruebas/db.json` (bórralo para empezar de cero).
Cada página consulta cambios cada 3 s, así un pedido hecho en otro navegador aparece solo en el panel.

Si se abre `index.html` directamente o con `python3 -m http.server`, todo funciona igual
pero los datos quedan solo en ese navegador.

## Páginas
| Archivo            | Vista                                                  |
|--------------------|--------------------------------------------------------|
| `index.html`       | Home: header con 4 imágenes en fundido cada 5 s, colecciones destacadas, "Diseñamos espacios", asesoría |
| `colecciones.html` | Catálogo con buscador, filtros por categoría (`?cat=sofas`), búsqueda (`?q=nogal`) y orden |
| `producto.html`    | Ficha de producto (`?id=silla-aurel`): galería con zoom, acabados, cantidad, favoritos, acordeones |
| `carrito.html`     | Carrito, resumen, barra de envío gratis, checkout y "Combinaciones perfectas" |
| `espacios.html`    | Galería de espacios con filtros (`?espacio=sala`), visor ampliado y enlace a cada pieza. Fotos en `GALLERY` (data.js) |
| `nosotros.html`    | Manifiesto, esencia, valores, proceso a pedido y CTA   |
| `admin.html`       | **Panel administrativo**. Se entra desde **Mi cuenta → Ingresar** con `admin@valk.co` / `valk2026` (redirige al panel; sin sesión, `admin.html` envía al login). Pedidos con filtros y búsqueda, detalle, confirmación de etapas con mensaje al cliente, cancelación, solicitudes de ayuda |

## Estructura
```
assets/css/styles.css   Estilos y tokens de marca (colores en :root)
assets/js/data.js       Catálogo: productos, categorías, acabados y precios
assets/js/colombia.js   Departamentos (32 + Bogotá D.C.) y sus 1.103 municipios para los formularios de envío
assets/js/app.js        Header/footer, carrito, favoritos, slider, buscador, cuentas, pedidos y páginas
assets/js/admin.js      Panel administrativo (usa la API interna window.VALK de app.js)
assets/img/             Imágenes optimizadas para web (JPG)
```

## Editar contenido
- **Productos y precios:** `assets/js/data.js` → arreglo `PRODUCTS`.
- **Color ámbar del hover:** `--amber` en `assets/css/styles.css`.
- **Intervalo del slider:** `5000` ms en `app.js` (función `home`).
- **Envío gratis:** `FREE_SHIPPING_FROM` en `data.js`.

## Probar el recorrido de un pedido
1. Agrega piezas al carrito → **Finalizar compra** → completa los datos de entrega.
2. **Pagar ahora** (o luego desde Mi cuenta → Mis pedidos → Pagar). Pago simulado:
   - Tarjeta `4242 4242 4242 4242` aprueba · `4000 0000 0000 0002` es rechazada (cualquier vencimiento futuro y CVC).
   - PSE aprueba siempre.
3. Abre `admin.html` (idealmente en otra pestaña) y confirma cada etapa del pedido:
   - **Confirmar pago** (si el cliente no pagó en línea: medio y referencia)
   - **Iniciar fabricación** (fecha estimada de entrega)
   - **Despachar** (transportadora y número de guía)
   - **Confirmar entrega** (quién recibió)
   Cada paso admite un mensaje para el cliente. La pestaña de la tienda se actualiza sola.
4. El cliente ve el seguimiento en **Mi cuenta → Mis pedidos** (con aviso "Actualizado"). En el panel, "Herramientas de prueba" permite reiniciar o eliminar un pedido.

## Pendiente para producción
- El carrito, favoritos y pedidos se guardan en el navegador (`localStorage`).
  El checkout registra el pedido y muestra la confirmación, pero **no cobra**:
  hay que conectar una pasarela (Wompi, PayU, Mercado Pago) o migrar a Shopify/WooCommerce.
- **Cuentas de cliente (simuladas):** registro, inicio de sesión, perfil con datos de entrega,
  historial de pedidos y favoritos por usuario funcionan, pero los usuarios viven solo en el
  navegador (`valk:users`, sesión en `valk:session`). No hay seguridad real. Al crear la base de
  datos, reemplazar los métodos del objeto `Auth` en `app.js` por llamadas al backend.
- **Panel administrativo:** el acceso es de demostración (credenciales fijas en `ADMIN`, `app.js`) y la página es pública
  para quien conozca la URL. Antes de publicar: usuarios administradores reales con roles en el backend.
- Los formularios de contacto y newsletter requieren un backend o servicio (p. ej. Formspree, Klaviyo).
- Enlaces de redes sociales: reemplazar por los perfiles reales en `app.js` (`renderFooter`).
