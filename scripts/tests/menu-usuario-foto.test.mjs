// MenuUsuario muestra la foto de la cuenta (`usuario.foto`) con `Avatar`, que cae a las iniciales si falta o no carga.
// base-ui no pinta la imagen en el servidor (espera a que cargue en el cliente), así que la foto se comprueba en la fuente
// y las iniciales de respaldo en el marcado.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(RAIZ, ruta), "utf8").replaceAll("\r\n", "\n");
const MENU = leer("src/components/nav/menu-usuario.tsx");
const AVATAR = leer("src/components/ui/avatar.tsx");
const { Avatar } = await cargarTsx("components/ui/avatar");

test("UsuarioMenu acepta foto opcional", () => {
  assert.match(MENU, /export type UsuarioMenu = \{[^}]*\n {2}foto\?: string;\n\};/);
});

test("el disparador y la ficha de la cuenta usan Avatar con la foto, sin referrer y en el color del acento", () => {
  assert.match(MENU, /import \{ Avatar \} from "@\/components\/ui\/avatar";/);
  assert.match(MENU, /<Avatar\s+nombre=\{usuario\.nombre \?\? usuario\.email\}\s+src=\{usuario\.foto\}\s+referrerPolicy="no-referrer"\s+tamano="sm"\s+className="bg-acento text-acento-texto shadow-xs"/);
  assert.equal(MENU.match(/<AvatarCuenta usuario=\{usuario\} \/>/g)?.length, 2);
  assert.doesNotMatch(MENU, /function iniciales/, "las iniciales salen de Avatar, no de una copia");
});

test("Avatar pasa referrerPolicy a la imagen", () => {
  assert.match(AVATAR, /referrerPolicy\?: React\.HTMLAttributeReferrerPolicy;/);
  assert.match(AVATAR, /<AvatarPrimitive\.Image src=\{src\} alt=\{nombre\} referrerPolicy=\{referrerPolicy\}/);
});

test("sin foto (o mientras no carga) Avatar muestra las iniciales", () => {
  const salida = renderToStaticMarkup(createElement(Avatar, { nombre: "Ana Torres", src: "https://lh3.googleusercontent.com/a/foto", referrerPolicy: "no-referrer", tamano: "sm" }));
  assert.match(salida, />AT</);
  assert.match(renderToStaticMarkup(createElement(Avatar, { nombre: "ana@acme.pe" })), />AN</);
});
