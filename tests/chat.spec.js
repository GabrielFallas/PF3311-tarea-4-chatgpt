/**
 * =============================================================
 *   GEMI CHAT - Casos de Prueba con Playwright
 *   PF3311 - Tarea 4 - Pruebas End-to-End  (40 casos / 8 suites)
 * =============================================================
 *
 * Requisitos: Flask en http://localhost:5000  (python3 app.py)
 *
 * Ejecutar todos:        npx playwright test
 * Con ventana visible:   npx playwright test --headed
 * Solo una suite:        npx playwright test --grep "Suite 3"
 * Reporte HTML:          npx playwright show-report
 */

const { test, expect } = require('@playwright/test');

// ─────────────────────────────────────────────────────────────────
//  Helpers compartidos
// ─────────────────────────────────────────────────────────────────

/** Espera a que desaparezca el indicador de escritura y retorna
 *  la burbuja bot en la posicion indicada. */
async function waitForBotReply(page, bubbleIndex = 1) {
  await page.locator('#typing').waitFor({ state: 'detached', timeout: 45_000 });
  const bubble = page.locator('.message.bot .bubble').nth(bubbleIndex);
  await bubble.waitFor({ timeout: 10_000 });
  return bubble;
}

/** Escribe un mensaje, lo envia y espera la respuesta de Gemi. */
async function sendAndWait(page, text, bubbleIndex = 1) {
  await page.locator('#userInput').fill(text);
  await page.locator('#sendBtn').click();
  return waitForBotReply(page, bubbleIndex);
}

// =============================================================
//  SUITE 1 - CARGA Y ESTRUCTURA DE LA PAGINA
// =============================================================
test.describe('Suite 1 - Carga y estructura de la pagina', () => {

  test('TC-01 Titulo y atributo de tema correcto', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Gemi/i);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('TC-02 Sidebar con todas sus secciones visibles', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.brand-name')).toContainText('Gemi');
    await expect(page.locator('.brand-sub')).toBeVisible();
    await expect(page.locator('#msgCount')).toContainText('mensajes');
    await expect(page.locator('#sessionDate')).not.toBeEmpty();
    await expect(page.locator('#sessionDuration')).toBeVisible();
    await expect(page.locator('#exportBtn')).toBeVisible();
    await expect(page.locator('#clearBtn')).toBeVisible();
    await expect(page.locator('.shortcut-row').first()).toBeVisible();
  });

  test('TC-03 Header: avatar, nombre, estado e indicador online', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.header-name')).toHaveText('Gemi');
    await expect(page.locator('#status')).toContainText('En');
    await expect(page.locator('.online-dot')).toBeVisible();
    await expect(page.locator('#themeBtn')).toBeVisible();
    await expect(page.locator('#resetBtn')).toBeVisible();
    await expect(page.locator('#menuBtn')).toBeVisible();
  });

  test('TC-04 Divisor "Hoy" y mensaje de bienvenida presente', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.date-divider')).toContainText('Hoy');
    const welcome = page.locator('.message.bot .bubble').first();
    await expect(welcome).toBeVisible();
    await expect(welcome).toContainText(/Hola/i);
  });

  test('TC-05 Footer: textarea, contador inicializado en 0 y boton enviar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#userInput')).toBeVisible();
    await expect(page.locator('#userInput')).toBeEnabled();
    await expect(page.locator('#charCounter')).toContainText('0 / 2000');
    await expect(page.locator('#sendBtn')).toBeEnabled();
  });

});

// =============================================================
//  SUITE 2 - FUNCIONALIDAD DEL INPUT
// =============================================================
test.describe('Suite 2 - Funcionalidad del area de entrada', () => {

  test('TC-06 Contador de caracteres se actualiza al escribir', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'Hola mundo');
    await expect(page.locator('#charCounter')).toContainText('10 / 2000');
  });

  test('TC-07 Contador cambia a clase "warn" al superar 75% del limite', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'a'.repeat(1501));
    await expect(page.locator('#charCounter')).toHaveClass(/warn/);
  });

  test('TC-08 Contador cambia a clase "limit" al superar 90% del limite', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'a'.repeat(1851));
    await expect(page.locator('#charCounter')).toHaveClass(/limit/);
  });

  test('TC-09 Enter envia el mensaje sin agregar salto de linea', async ({ page }) => {
    await page.goto('/');
    await page.click('#userInput');
    await page.type('#userInput', 'Mensaje con Enter');
    const before = await page.locator('.message').count();
    await page.keyboard.press('Enter');
    await expect(page.locator('.message')).toHaveCount(before + 1, { timeout: 3000 });
  });

  test('TC-10 Input se vacia despues de enviar', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'Test vaciado');
    await page.click('#sendBtn');
    await expect(page.locator('#userInput')).toHaveValue('');
  });

  test('TC-11 Mensaje vacio no se envia ni incrementa el contador', async ({ page }) => {
    await page.goto('/');
    const before = await page.locator('.message').count();
    await page.click('#sendBtn');
    expect(await page.locator('.message').count()).toBe(before);
  });

  test('TC-12 Input recibe foco automatico al cargar la pagina', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#userInput')).toBeFocused();
  });

});

// =============================================================
//  SUITE 3 - CONVERSACION CON GEMI (API EN VIVO)
// =============================================================
test.describe('Suite 3 - Conversacion e integracion con Gemini API', () => {

  test('TC-13 Burbuja de usuario aparece inmediatamente al enviar', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'Hola Gemi!');
    await page.click('#sendBtn');
    await expect(page.locator('.message.user .bubble').first()).toContainText('Hola Gemi!');
  });

  test('TC-14 Indicador de escritura aparece y desaparece correctamente', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'Dime algo corto');
    await page.click('#sendBtn');
    await page.locator('#typing').waitFor({ state: 'detached', timeout: 45_000 });
    await expect(page.locator('.message.bot .bubble').nth(1)).toBeVisible({ timeout: 5_000 });
  });

  test('TC-15 Respuesta de Gemi es texto no vacio', async ({ page }) => {
    await page.goto('/');
    const reply = await sendAndWait(page, 'Como te llamas?', 1);
    const text  = await reply.textContent();
    expect(text.trim().length).toBeGreaterThan(5);
  });

  test('TC-16 Estado del header regresa a "En linea" tras recibir respuesta', async ({ page }) => {
    await page.goto('/');
    await page.fill('#userInput', 'Dame 3 consejos rapidos');
    await page.click('#sendBtn');
    await page.locator('#typing').waitFor({ state: 'detached', timeout: 45_000 });
    await expect(page.locator('#status')).toContainText('En');
  });

  test('TC-17 Contador del sidebar se incrementa con cada mensaje enviado', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#msgCount')).toContainText('0 mensajes');
    const reply = await sendAndWait(page, 'Hola', 1);
    await expect(reply).toBeVisible();
    const numText = await page.locator('#msgCount').textContent();
    expect(parseInt(numText)).toBeGreaterThanOrEqual(2);
  });

  test('TC-18 Memoria conversacional: Gemi recuerda el nombre dado', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Mi nombre es PruebaBot999', 1);
    const secondReply = await sendAndWait(page, 'Recuerdas como me llamo?', 2);
    const text = await secondReply.textContent();
    expect(text.toLowerCase()).toContain('pruebabot999');
  });

});

// =============================================================
//  SUITE 4 - REINICIO DE CONVERSACION
// =============================================================
test.describe('Suite 4 - Reinicio de conversacion', () => {

  test('TC-19 Boton reset del header limpia el historial', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Mensaje antes del reset', 1);
    await page.click('#resetBtn');
    await expect(page.locator('.message.bot')).toHaveCount(1);
    await expect(page.locator('.message.bot').first()).toContainText(/reiniciada|nueva/i);
  });

  test('TC-20 Boton "Nueva conversacion" del sidebar limpia el historial', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Hola desde sidebar', 1);
    await page.click('#clearBtn');
    await expect(page.locator('.message.bot')).toHaveCount(1);
  });

  test('TC-21 Atajo Ctrl+R limpia el historial', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Hola teclado', 1);
    await page.keyboard.press('Control+r');
    await expect(page.locator('.message.bot')).toHaveCount(1);
  });

  test('TC-22 Despues del reset el contador queda en 1', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Hola', 1);
    await page.click('#resetBtn');
    await expect(page.locator('#msgCount')).toContainText('1 mensaje');
  });

  test('TC-23 Toast de confirmacion aparece al reiniciar', async ({ page }) => {
    await page.goto('/');
    await page.click('#resetBtn');
    await expect(page.locator('.toast')).toBeVisible({ timeout: 3_000 });
    await expect(page.locator('.toast')).toContainText(/reiniciado/i);
  });

});

// =============================================================
//  SUITE 5 - CAMBIO DE TEMA
// =============================================================
test.describe('Suite 5 - Cambio de tema oscuro / claro', () => {

  test('TC-24 Tema oscuro es el predeterminado al cargar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('TC-25 Primer clic en icono de tema cambia a claro', async ({ page }) => {
    await page.goto('/');
    await page.click('#themeBtn');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('TC-26 Segundo clic regresa al tema oscuro', async ({ page }) => {
    await page.goto('/');
    await page.click('#themeBtn');
    await page.click('#themeBtn');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('TC-27 Toast de confirmacion aparece al cambiar tema', async ({ page }) => {
    await page.goto('/');
    await page.click('#themeBtn');
    await expect(page.locator('.toast')).toBeVisible({ timeout: 3_000 });
    await expect(page.locator('.toast')).toContainText(/modo/i);
  });

});

// =============================================================
//  SUITE 6 - EXPORTAR CONVERSACION
// =============================================================
test.describe('Suite 6 - Exportar conversacion', () => {

  test('TC-28 Exportar sin mensajes muestra toast de error', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      document.getElementById('messages').innerHTML = '';
    });
    await page.click('#exportBtn');
    await expect(page.locator('.toast.error')).toBeVisible({ timeout: 3_000 });
  });

  test('TC-29 Exportar con mensajes descarga archivo .md correcto', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Hola Gemi, soy una prueba de exportacion', 1);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#exportBtn'),
    ]);
    expect(download.suggestedFilename()).toMatch(/gemi-chat-\d+\.md/);
    await expect(page.locator('.toast.success')).toBeVisible({ timeout: 3_000 });
  });

  test('TC-30 Atajo Ctrl+E dispara la descarga del archivo', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Prueba de atajo exportar', 1);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.keyboard.press('Control+e'),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.md$/);
  });

});

// =============================================================
//  SUITE 7 - SIDEBAR Y RESPONSIVIDAD
// =============================================================
test.describe('Suite 7 - Sidebar y responsividad movil', () => {

  test('TC-31 Sidebar visible por defecto en escritorio (>= 700px)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.sidebar')).toBeVisible();
  });

  test('TC-32 Sidebar no tiene clase "open" en movil al cargar', async ({ browser }) => {
    const ctx  = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.sidebar')).not.toHaveClass(/open/);
    await ctx.close();
  });

  test('TC-33 Boton menu abre el sidebar en movil', async ({ browser }) => {
    const ctx  = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.click('#menuBtn');
    await expect(page.locator('.sidebar')).toHaveClass(/open/, { timeout: 3_000 });
    await ctx.close();
  });

  test('TC-34 Boton X cierra el sidebar en movil', async ({ browser }) => {
    const ctx  = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.click('#menuBtn');
    await page.click('#sidebarClose');
    await expect(page.locator('.sidebar')).not.toHaveClass(/open/, { timeout: 3_000 });
    await ctx.close();
  });

});

// =============================================================
//  SUITE 8 - API REST BACKEND DIRECTO
// =============================================================
test.describe('Suite 8 - API REST backend', () => {

  test('TC-35 GET / devuelve 200 y HTML con "Gemi"', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/html');
    expect(await res.text()).toContain('Gemi');
  });

  test('TC-36 POST /chat con mensaje valido devuelve 200 y campo "reply"', async ({ request }) => {
    const res = await request.post('/chat', {
      data: { message: 'Test API directo' },
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('reply');
    expect(body.reply.length).toBeGreaterThan(0);
  });

  test('TC-37 POST /chat con mensaje vacio devuelve 400 con campo "error"', async ({ request }) => {
    const res = await request.post('/chat', {
      data: { message: '' },
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body).toHaveProperty('error');
  });

  test('TC-38 POST /chat sin campo message devuelve 400', async ({ request }) => {
    const res = await request.post('/chat', {
      data: {},
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status()).toBe(400);
  });

  test('TC-39 POST /reset devuelve 200 con { ok: true }', async ({ request }) => {
    const res = await request.post('/reset', {
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });

  test('TC-40 Historial persiste entre llamadas de la misma sesion de browser', async ({ page }) => {
    await page.goto('/');
    await sendAndWait(page, 'Mi color favorito es el azul', 1);
    const reply2 = await sendAndWait(page, 'Cual es mi color favorito?', 2);
    const text   = await reply2.textContent();
    expect(text.toLowerCase()).toContain('azul');
  });

});
