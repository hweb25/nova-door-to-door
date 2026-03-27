import { Request, Response } from "express";
import { stringify } from "csv-stringify";
import * as ExcelJS from "exceljs";
import PdfPrinter from "pdfmake";
import { TDocumentDefinitions } from "pdfmake/interfaces";

// Tipos para datos de exportación
type ExportFormat = "csv" | "excel" | "pdf";
type ExportData = Record<string, any>[];
type ColumnDefinition = {
  header: string;
  key: string;
  width?: number;
};

interface ExportOptions {
  filename: string;
  columns: ColumnDefinition[];
  data: ExportData;
  title?: string;
  subtitle?: string;
  footerText?: string;
  orientation?: "portrait" | "landscape";
}

/**
 * Servicio de exportación de datos
 */
export const exportService = {
  /**
   * Exporta datos al formato especificado
   */
  async exportData(req: Request, res: Response, format: ExportFormat, options: ExportOptions) {
    try {
      switch (format) {
        case "csv":
          return this.exportToCsv(res, options);
        case "excel":
          return this.exportToExcel(res, options);
        case "pdf":
          return this.exportToPdf(res, options);
        default:
          throw new Error(`Formato no soportado: ${format}`);
      }
    } catch (error) {
      console.error(`Error exportando datos a ${format}:`, error);
      res.status(500).json({ error: `Error exportando datos a ${format}` });
    }
  },

  /**
   * Exporta datos a formato CSV
   */
  async exportToCsv(res: Response, options: ExportOptions) {
    const { filename, columns, data } = options;
    
    // Configuración de cabeceras para la descarga
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=${filename}.csv`);
    
    // Mapear columnas para el formato CSV
    const csvColumns = columns.map(col => ({
      key: col.key,
      header: col.header
    }));
    
    // Crear flujo de transformación CSV
    const stringifier = stringify({ header: true, columns: csvColumns });
    
    // Enviar datos a través del flujo
    stringifier.pipe(res);
    
    // Escribir cada fila al flujo
    data.forEach(row => stringifier.write(row));
    
    // Finalizar el flujo
    stringifier.end();
  },

  /**
   * Exporta datos a formato Excel
   */
  async exportToExcel(res: Response, options: ExportOptions) {
    const { filename, columns, data, title, subtitle } = options;
    
    // Crear un nuevo libro de trabajo y hoja
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Datos");
    
    // Configurar columnas
    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: col.width || 20
    }));
    
    // Agregar título si se proporciona
    if (title) {
      const titleRow = worksheet.addRow([title]);
      titleRow.font = { bold: true, size: 16 };
      worksheet.mergeCells(`A1:${String.fromCharCode(65 + columns.length - 1)}1`);
      worksheet.addRow([]); // Fila en blanco después del título
    }
    
    // Agregar subtítulo si se proporciona
    if (subtitle) {
      const subtitleRow = worksheet.addRow([subtitle]);
      subtitleRow.font = { italic: true, size: 12 };
      worksheet.mergeCells(`A${title ? 3 : 1}:${String.fromCharCode(65 + columns.length - 1)}${title ? 3 : 1}`);
      worksheet.addRow([]); // Fila en blanco después del subtítulo
    }
    
    // Establecer estilos para encabezados
    const headerRow = worksheet.getRow(title && subtitle ? 5 : title || subtitle ? 3 : 1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };
    
    // Agregar datos
    worksheet.addRows(data);
    
    // Configurar estilos para todas las celdas
    worksheet.eachRow((row, rowIndex) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });
    
    // Configurar cabeceras para la descarga
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename=${filename}.xlsx`);
    
    // Escribir el libro al flujo de respuesta
    await workbook.xlsx.write(res);
    res.end();
  },

  /**
   * Exporta datos a formato PDF
   */
  async exportToPdf(res: Response, options: ExportOptions) {
    const { filename, columns, data, title, subtitle, footerText, orientation = "portrait" } = options;
    
    // Configuración de fuentes para pdfmake
    const fonts = {
      Roboto: {
        normal: 'node_modules/pdfmake/fonts/Roboto/Roboto-Regular.ttf',
        bold: 'node_modules/pdfmake/fonts/Roboto/Roboto-Medium.ttf',
        italics: 'node_modules/pdfmake/fonts/Roboto/Roboto-Italic.ttf',
        bolditalics: 'node_modules/pdfmake/fonts/Roboto/Roboto-MediumItalic.ttf'
      }
    };
    
    // Crear instancia de la impresora PDF
    const printer = new PdfPrinter(fonts);
    
    // Preparar encabezados y cuerpo del documento
    const headers = columns.map(col => col.header);
    const body = [headers, ...data.map(item => columns.map(col => item[col.key] || ''))];
    
    // Definir documento PDF
    const docDefinition: TDocumentDefinitions = {
      pageOrientation: orientation,
      pageMargins: [40, 60, 40, 60],
      content: [
        // Título y subtítulo si se proporcionan
        ...(title ? [{ text: title, style: 'title' }] : []),
        ...(subtitle ? [{ text: subtitle, style: 'subtitle', margin: [0, 0, 0, 20] }] : []),
        
        // Tabla de datos
        {
          table: {
            headerRows: 1,
            widths: columns.map(col => col.width || '*'),
            body: body
          },
          layout: {
            hLineWidth: function(i: number, node: any) { return 0.5; },
            vLineWidth: function(i: number, node: any) { return 0.5; },
            hLineColor: function(i: number, node: any) { return '#aaa'; },
            vLineColor: function(i: number, node: any) { return '#aaa'; },
            fillColor: function(rowIndex: number, node: any, columnIndex: number) {
              return (rowIndex === 0) ? '#f2f2f2' : null;
            }
          }
        }
      ],
      footer: function(currentPage, pageCount) {
        const text = footerText 
          ? `${footerText} | Página ${currentPage} de ${pageCount}` 
          : `Página ${currentPage} de ${pageCount}`;
          
        return { text, alignment: 'center', margin: [40, 0] };
      },
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        subtitle: {
          fontSize: 14,
          italics: true,
          margin: [0, 0, 0, 20]
        }
      },
      defaultStyle: {
        fontSize: 10
      }
    };
    
    // Generar PDF
    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    
    // Configurar cabeceras para la descarga
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}.pdf`);
    
    // Transmitir PDF al cliente
    pdfDoc.pipe(res);
    pdfDoc.end();
  }
};