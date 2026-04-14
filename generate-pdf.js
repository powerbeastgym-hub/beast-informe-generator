// Archivo: .netlify/functions/generate-pdf.js
const chromium = require('chrome-aws-lambda');

exports.handler = async function(event, context) {
    // 1. Obtener los datos enviados desde el formulario
    const data = JSON.parse(event.body);

    // 2. --- REALIZAR CÁLCULOS ---
    // (Estas son fórmulas de ejemplo, puedes ajustarlas a tu metodología)
    
    // Cálculo de Somatotipo (Heath-Carter - Simplificado)
    const endomorfia = (0.718 * (data.plg_triceps + data.plg_subscapular + data.plg_suprailiaco)) + 4.2;
    const mesomorfia = (0.858 * data.prm_brazo + 0.601 * data.prm_cintura + 0.188 * data.prm_muslo - (0.131 * data.estatura)) + 4.5;
    const ectomorfia = (0.188 * ((data.prm_cintura * data.prm_cadera) / data.prm_muslo) - (0.678 * data.peso)) + 2.4;
    
    const somatotipoX = mesomorfia.toFixed(1);
    const somatotipoY = endomorfia.toFixed(1);
    
    let somatotipoDesc = "ECTO - MESO; Predominio lineal y muscular.";
    if (mesomorfia > endomorfia && mesomorfia > ectomorfia) somatotipoDesc = "MESO - ENDO; Predominio muscular seguido de la adiposidad.";
    else if (endomorfia > mesomorfia && endomorfia > ectomorfia) somatotipoDesc = "ENDO - MESO; Predominio adiposo seguido de muscular.";

    // Cálculo TMB (Mifflin-St Jeor)
    const edad = 30; // Supongamos una edad fija o pídela en el formulario
    const tmb = (10 * data.peso) + (6.25 * data.estatura) - (5 * edad) + 5; // Fórmula para hombres
    
    // Cálculo de calorías y macronutrientes
    const factorActividad = 1.55; // Moderadamente activo
    const caloriasDiarias = Math.round(tmb * factorActividad);
    const proteinasDiarias = Math.round(2.0 * data.peso); // 2g por kg de peso
    const grasasMaximas = Math.round((caloriasDiarias * 0.25) / 9); // 25% de calorias de grasa
    const choDiarios = Math.round((caloriasDiarias - (proteinasDiarias * 4) - (grasasMaximas * 9)) / 4);

    // 3. --- CREAR LA PLANTILLA HTML DEL PDF ---
    // Usamos un template string para inyectar los datos directamente en el HTML
    const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <style>
            @page { size: A4; margin: 15mm; }
            body { 
                font-family: 'Inter', sans-serif; 
                color: #111827; /* Beast Black */
                background-color: #FFFFFF;
                margin: 0;
                padding: 0;
            }
            .header { text-align: center; border-bottom: 2px solid #E3B04B; padding-bottom: 10px; margin-bottom: 25px; }
            .titulo-principal { font-size: 28px; font-weight: 800; letter-spacing: 1px; }
            .subtitulo { font-size: 14px; font-weight: 500; color: #4B5563; }
            .contenedor { display: flex; justify-content: space-between; }
            .columna-izquierda { width: 48%; font-size: 12px; line-height: 1.8; }
            .columna-derecha { width: 48%; font-size: 12px; }
            .dato-label { font-weight: 700; }
            .caja-somatotipo { background-color: #F9FAFB; border-left: 4px solid #E3B04B; padding: 15px; margin-bottom: 20px; }
            .somatotipo-title { font-weight: 700; font-size: 14px; }
            .somatotipo-desc { font-size: 13px; margin-top: 5px; font-style: italic; }
            .valores-calorias { text-align: center; background: #111827; color: #FFFFFF; padding: 20px 10px; border-radius: 8px; margin-top: 20px; }
            .valor-grande { font-size: 42px; font-weight: 700; color: #E3B04B; line-height: 1; }
            .valor-label { font-size: 11px; font-weight: 500; color: #D1D5DB; text-transform: uppercase; letter-spacing: 1px; }
            .footer { text-align: center; margin-top: 40px; font-size: 10px; color: #6B7280; }
            .grafia-container { margin-top: 20px; text-align: center; }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="titulo-principal">INFORME ANTROPOMÉTRICO</div>
            <div class="subtitulo">BEAST WELLNESS CLUB</div>
            <div class="subtitulo">beastwellnessclub@gmail.com</div>
        </div>

        <div class="contenedor">
            <div class="columna-izquierda">
                <p><span class="dato-label">Valorador:</span> ${data.valorador}</p>
                <p><span class="dato-label">Evaluado:</span> ${data.evaluado}</p>
                <p><span class="dato-label">Fecha:</span> ${data.fecha}</p>
                <br>
                <p><span class="dato-label">Peso:</span> ${data.peso} kg</p>
                <p><span class="dato-label">Estatura:</span> ${data.estatura} cm</p>
                <br>
                <p><span class="dato-label">Plg Tríceps:</span> ${data.plg_triceps} mm</p>
                <p><span class="dato-label">Plg Subescapular:</span> ${data.plg_subscapular} mm</p>
                <p><span class="dato-label">Plg Suprailíaco:</span> ${data.plg_suprailiaco} mm</p>
                <p><span class="dato-label">Plg Supraespinal:</span> ${data.plg_supraespinal} mm</p>
                <p><span class="dato-label">Plg Abdominal:</span> ${data.plg_abdominal} mm</p>
                <p><span class="dato-label">Plg Muslo:</span> ${data.plg_muslo} mm</p>
                <p><span class="dato-label">Plg Pantorrilla:</span> ${data.plg_pantorrilla} mm</p>
                <br>
                <p><span class="dato-label">PRM Brazo:</span> ${data.prm_brazo} cm</p>
                <p><span class="dato-label">PRM Brazo_c:</span> ${data.prm_brazo_c} cm</p>
                <p><span class="dato-label">PRM Tórax:</span> ${data.prm_torax} cm</p>
                <p><span class="dato-label">PRM Cintura:</span> ${data.prm_cintura} cm</p>
                <p><span class="dato-label">PRM Cadera:</span> ${data.prm_cadera} cm</p>
                <p><span class="dato-label">PRM Muslo:</span> ${data.prm_muslo} cm</p>
                <p><span class="dato-label">PRM Pantorrilla:</span> ${data.prm_pantorrilla} cm</p>
            </div>

            <div class="columna-derecha">
                <div class="caja-somatotipo">
                    <div class="somatotipo-title">Somatotipo:</div>
                    <div class="somatotipo-desc">${somatotipoDesc}</div>
                </div>
                <div class="grafia-container">
                    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
                        <!-- Fondo de la gráfica -->
                        <rect width="100%" height="100%" fill="#F9FAFB" stroke="#111827" stroke-width="2"/>
                        <!-- Ejes -->
                        <line x1="100" y1="20" x2="100" y2="180" stroke="#D1D5DB" stroke-width="1"/>
                        <line x1="20" y1="100" x2="180" y2="100" stroke="#D1D5DB" stroke-width="1"/>
                        <!-- Etiquetas de ejes -->
                        <text x="105" y="15" font-family="Inter" font-size="10" fill="#111827">Y</text>
                        <text x="185" y="105" font-family="Inter" font-size="10" fill="#111827">X</text>
                        <!-- Punto del usuario (valores escalados para encajar en el SVG) -->
                        <circle cx="${100 + (somatotipoX * 15)}" cy="${100 - (somatotipoY * 10)}" r="8" fill="#E3B04B" stroke="#111827" stroke-width="2"/>
                    </svg>
                </div>
                <div class="valores-calorias">
                    <div>
                        <div class="valor-grande">${tmb}</div>
                        <div class="valor-label">TMB</div>
                    </div>
                    <div>
                        <div class="valor-grande">${caloriasDiarias}</div>
                        <div class="valor-label">Cal. Diarias</div>
                    </div>
                </div>
                <div class="footer">
                    <p>Proteína Diaria: ${proteinasDiarias}g | CHOs Diarios: ${choDiarios}g | Grasa Máx: ${grasasMaximas}g</p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;

    // 4. --- GENERAR EL PDF CON PUPPETEER ---
    let browser;
    try {
        browser = await chromium.puppeteer.launch({
            args: chromium.args,
            defaultViewport: chromium.defaultViewport,
            executablePath: await chromium.executablePath,
        });

        const page = await browser.newPage();
        await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
        
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            preferCSSPageSize: true,
        });

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="informe_${data.evaluado.replace(/\s+/g, '_')}.pdf"`,
            },
            body: Buffer.from(pdf).toString('base64'),
            isBase64Encoded: true,
        };

    } catch (error) {
        return { statusCode: 500, body: error.toString() };
    } finally {
        if (browser) {
            await browser.close();
        }
    }
};
