import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Aumentamos el límite para recibir fotos en Base64
  app.use(express.json({ limit: '50mb' }));

  // Configuración de Nodemailer
  // Nota: Se requiere SMTP_USER y SMTP_PASS en el entorno (.env)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  app.post("/api/report", async (req, res) => {
    const formData = req.body;
    const targetEmail = "ramirezp.edwin@gmail.com";
    
    try {
      // Mapeo de evidencias (Imágenes) a HTML
      const evidenceHtml = formData.evidences?.map((img: string, index: number) => `
        <div style="margin: 10px; display: inline-block; vertical-align: top; text-align: center; border: 1px solid #eee; padding: 10px; border-radius: 8px;">
          <img src="${img}" style="width: 350px; height: auto; border-radius: 4px; display: block; margin-bottom: 5px;" />
          <p style="margin: 0; font-size: 12px; color: #666;">Evidencia ${index + 1}</p>
        </div>
      `).join('') || '<p>No se adjuntaron evidencias fotográficas.</p>';

      const reportHtml = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; max-width: 900px; margin: 0 auto; padding: 0; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; background-color: #fff;">
          <header style="background-color: #FF6B00; color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; letter-spacing: 1px;">Voltara Technical Survey</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Reporte de Inspección Fotovoltaica Detallado</p>
          </header>
          
          <div style="padding: 30px;">
            <section style="margin-bottom: 30px;">
              <h2 style="color: #FF6B00; border-bottom: 2px solid #FF6B00; padding-bottom: 8px; margin-bottom: 15px; font-size: 20px;">1. Información del Cliente</h2>
              <table style="width: 100%; border-collapse: collapse; background-color: #f9f9f9; border-radius: 8px;">
                <tr><td style="padding: 12px; border-bottom: 1px solid #eee; width: 30%;"><strong>Cliente:</strong></td><td style="padding: 12px; border-bottom: 1px solid #eee;">${formData.generalInfo?.clientName || 'N/A'}</td></tr>
                <tr><td style="padding: 12px; border-bottom: 1px solid #eee;"><strong>Dirección:</strong></td><td style="padding: 12px; border-bottom: 1px solid #eee;">${formData.generalInfo?.address || 'N/A'}</td></tr>
                <tr><td style="padding: 12px;"><strong>Contacto:</strong></td><td style="padding: 12px;">${formData.generalInfo?.contact || 'N/A'}</td></tr>
              </table>
            </section>

            <section style="margin-bottom: 30px;">
              <h2 style="color: #FF6B00; border-bottom: 2px solid #FF6B00; padding-bottom: 8px; margin-bottom: 15px; font-size: 20px;">2. Datos Técnicos de Instalación</h2>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; background-color: #f9f9f9; padding: 20px; border-radius: 8px;">
                <div style="margin-bottom: 10px;">
                  <p style="margin: 5px 0;"><strong>Dimensiones:</strong> ${formData.installationArea?.dimensions || 'N/A'} m²</p>
                  <p style="margin: 5px 0;"><strong>Orientación:</strong> ${formData.installationArea?.orientation || 'N/A'}°</p>
                  <p style="margin: 5px 0;"><strong>Inclinación:</strong> ${formData.installationArea?.inclination || 'N/A'}°</p>
                </div>
                <div style="margin-bottom: 10px;">
                  <p style="margin: 5px 0;"><strong>Consumo Mensual:</strong> ${formData.energyProfile?.monthlyConsumption || 'N/A'} kWh</p>
                  <p style="margin: 5px 0;"><strong>Infraestructura:</strong> ${formData.electricalInfra?.gridSystem || 'N/A'}</p>
                  <p style="margin: 5px 0;"><strong>Voltaje:</strong> ${formData.electricalInfra?.voltage || 'N/A'}V</p>
                </div>
              </div>
            </section>

            <section style="margin-bottom: 30px;">
              <h2 style="color: #FF6B00; border-bottom: 2px solid #FF6B00; padding-bottom: 8px; margin-bottom: 15px; font-size: 20px;">3. Evidencias Fotográficas</h2>
              <div style="text-align: center; background-color: #fcfcfc; padding: 20px; border-radius: 8px; border: 1px dashed #ddd;">
                ${evidenceHtml}
              </div>
            </section>

            <section style="margin-bottom: 20px;">
              <h2 style="color: #FF6B00; border-bottom: 2px solid #FF6B00; padding-bottom: 8px; margin-bottom: 15px; font-size: 20px;">4. Notas Adicionales</h2>
              <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; font-style: italic; color: #555;">
                ${formData.additionalNotes || 'No se registraron notas adicionales durante la visita.'}
              </div>
            </section>
          </div>

          <footer style="background-color: #333; color: #aaa; padding: 20px; font-size: 11px; text-align: center;">
            <p style="margin: 0;">Este reporte fue generado automáticamente por la plataforma Voltara Technical Survey.</p>
            <p style="margin: 5px 0 0 0;">Para exportar a PDF, use la función "Imprimir" de su gestor de correo y seleccione "Guardar como PDF".</p>
          </footer>
        </div>
      `;

      await transporter.sendMail({
        from: `"Voltara Survey" <${process.env.SMTP_USER}>`,
        to: targetEmail,
        subject: `📋 Reporte Técnico FV - ${formData.generalInfo?.clientName || 'Nuevo Cliente'}`,
        html: reportHtml,
      });

      res.json({ success: true, message: "Reporte enviado exitosamente a " + targetEmail });
    } catch (error) {
      console.error("Error al enviar email:", error);
      res.status(500).json({ success: false, message: "Error al procesar el reporte y enviar el correo. Verifique las credenciales SMTP." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
