# Santo Remedio · Catálogo y panel

App web con:

- **Catálogo para clientes** (`/`): combos, promos y productos por unidad. Tiene un carrito, y el pedido se manda por WhatsApp ya escrito.
- **Panel de administración** (`/admin.html`): se entra con contraseña. Sirve para cargar el costo, el flete del proveedor, el stock y los precios de cada producto, y para armar combos y promos (muestra la ganancia de cada uno). También permite ver los pedidos y configurar el número de WhatsApp, la zona, el envío y el alias.

Los datos quedan guardados en Netlify (Netlify Blobs), así que cualquier persona con la contraseña puede actualizar precios y stock desde el celular, sin tocar código.

---

## Cómo publicarla en Netlify (una sola vez)

> Hace falta subirla con GitHub o con la herramienta de Netlify para la terminal. La opción de **arrastrar la carpeta** a Netlify no sirve en este caso, porque no activa el panel ni el guardado de pedidos.

### Opción A — con GitHub (recomendada)

1. Creá una cuenta en https://github.com (si no tenés) y un repositorio nuevo, por ejemplo `santo-remedio`.
2. En el repositorio, tocá **Add file → Upload files** y subí **todo el contenido** de esta carpeta (las carpetas `public` y `netlify`, más los archivos `netlify.toml`, `package.json` y este `LEEME.md`). Confirmá con **Commit changes**.
3. Entrá a https://app.netlify.com → **Add new site → Import an existing project → GitHub** y elegí el repositorio. No cambies nada de la configuración de build (Netlify la lee de `netlify.toml`) y tocá **Deploy**.
4. Cuando termine, andá a **Site configuration → Environment variables → Add a variable**:
   - Key: `ADMIN_PASSWORD`
   - Value: la contraseña que van a usar para entrar al panel (que sea larga y no la compartan por grupos).
5. Volvé a **Deploys → Trigger deploy → Deploy site** para que tome la contraseña.
6. Listo. El catálogo queda en `https://TU-SITIO.netlify.app` y el panel en `https://TU-SITIO.netlify.app/admin.html`.

Para cambiar el nombre del link: **Site configuration → Change site name** (por ejemplo `santoremedio.netlify.app`).

### Opción B — desde la terminal

```bash
npm install
npx netlify-cli login
npx netlify-cli init        # crea el sitio
npx netlify-cli env:set ADMIN_PASSWORD "tu-contraseña"
npx netlify-cli deploy --build --prod
```

---

## Primeros pasos en el panel

1. Entrá a `/admin.html` con la contraseña.
2. **Configuración**: cargá el número de WhatsApp (formato `549` + característica sin 0 + número sin 15, por ejemplo `5492920123456`), la zona, el horario, el costo del envío y el alias. Tocá **Guardar cambios**.
3. **Productos**: cargá **costo** y **flete** de cada uno para ver la ganancia. El **precio** por unidad: si lo dejás en 0, el producto solo aparece dentro de los combos. El **stock**: si lo dejás vacío, no se controla.
4. **Combos y promos**: revisá precios y qué incluye cada uno. Los combos ya están cargados con los precios de las historias.
5. **Pedidos**: cuando un cliente manda un pedido por WhatsApp, también aparece acá. Al pasarlo a **confirmado** se descuenta el stock y si lo **cancelás** se devuelve.

> Importante: siempre tocar **Guardar cambios** después de editar. Si dos personas editan al mismo tiempo, queda guardado lo último que se guardó.

## Notas

- El catálogo pide confirmar que la persona es mayor de 18 años y muestra la leyenda legal de venta de alcohol.
- Las fotos de los productos están en `public/img`. Para cambiar una foto, desde el panel tocá la foto del producto y subí otra (JPG, PNG o WEBP, hasta 4 MB).
- Los datos iniciales están en `netlify/lib/seed.mjs` y `public/seed.json`. Se usan solo la primera vez: después manda lo que se guarde desde el panel.


listo 7.12
