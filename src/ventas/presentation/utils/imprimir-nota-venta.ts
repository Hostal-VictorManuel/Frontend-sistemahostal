import type { Venta } from '@/ventas/domain/model/venta.model';

function formatearFecha(fechaIso: string): string {
    return new Date(fechaIso).toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function imprimirNotaVenta(venta: Venta): void {
    const filasProductos = venta.lineas
        .map(
            (linea) => `
        <tr>
          <td>${linea.cantidad} × ${linea.nombreProducto}</td>
          <td class="derecha">S/ ${linea.subtotal.toFixed(2)}</td>
        </tr>
      `
        )
        .join('');

    const filasPagos = venta.pagos
        .map(
            (pago) => `
        <tr>
          <td>${pago.nombreMetodoDePago}</td>
          <td class="derecha">S/ ${pago.monto.toFixed(2)}</td>
        </tr>
      `
        )
        .join('');

    const html = `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Nota de venta ${venta.numeroVenta}</title>
        <style>
          @page {
            size: letter;
            margin: 0;
          }
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            margin: 0;
            padding: 20px 0;
            display: flex;
            justify-content: center;
          }
          .nota {
            width: 300px;
          }
          h1 {
            font-size: 16px;
            text-align: center;
            margin: 0 0 4px;
          }
          .subtitulo {
            text-align: center;
            margin: 0 0 12px;
          }
          hr {
            border: none;
            border-top: 1px dashed #000;
            margin: 8px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          td {
            padding: 2px 0;
            vertical-align: top;
          }
          .derecha {
            text-align: right;
            white-space: nowrap;
          }
          .total td {
            font-weight: bold;
            font-size: 14px;
            padding-top: 6px;
          }
          .info p {
            margin: 2px 0;
          }
        </style>
      </head>
      <body>
        <div class="nota">
          <h1>Sistema Hostal</h1>
          <p class="subtitulo">Nota de venta</p>
          <hr />
          <div class="info">
            <p><strong>N° venta:</strong> ${venta.numeroVenta}</p>
            <p><strong>Fecha:</strong> ${formatearFecha(venta.fechaHoraInicio)}</p>
            ${venta.numeroHabitacion ? `<p><strong>Habitación:</strong> ${venta.numeroHabitacion}</p>` : ''}
          </div>
          <hr />
          <table>
            ${filasProductos}
          </table>
          <hr />
          <table class="total">
            <tr>
              <td>Total</td>
              <td class="derecha">S/ ${venta.total.toFixed(2)}</td>
            </tr>
          </table>
          ${
        venta.pagos.length
            ? `
                <hr />
                <table>
                  ${filasPagos}
                </table>
              `
            : ''
    }
          ${venta.vueltoEfectivo ? `<p style="text-align: right; margin-top: 4px;"><strong>Vuelto:</strong> S/ ${venta.vueltoEfectivo.toFixed(2)}</p>` : ''}
          ${venta.observaciones ? `<hr /><p><strong>Obs.:</strong> ${venta.observaciones}</p>` : ''}
          <hr />
          <p class="subtitulo">¡Gracias por su compra!</p>
        </div>
      </body>
    </html>
  `;

    const ventana = window.open('', '_blank', 'width=400,height=600');
    if (!ventana) {
        alert('El navegador bloqueó la ventana de impresión. Habilitá los pop-ups para este sitio.');
        return;
    }

    ventana.document.write(html);
    ventana.document.close();
    ventana.focus();
    ventana.print();
}