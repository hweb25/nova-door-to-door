import { Request, Response } from "express";
import { exportService } from "../services/export-service";
import { db } from "../../db";
import { collectors, users, donations, applicants, collectorPayments, trainingProgress } from "../../shared/schema";
import { eq, and, between, desc, like, or } from "drizzle-orm";
import { format } from "date-fns";

/**
 * Controlador para manejar las exportaciones de datos
 */
export const exportController = {
  /**
   * Exporta la lista de recolectores
   */
  async exportCollectors(req: Request, res: Response) {
    try {
      const { format = "csv" } = req.query;
      const { status, dateFrom, dateTo, search } = req.query;
      
      // Construir la consulta con filtros opcionales
      let query = db.select({
        id: collectors.id,
        name: users.fullName,
        email: users.email,
        phone: users.phoneNumber,
        status: collectors.status,
        walletBalance: collectors.walletBalance,
        totalCollected: collectors.totalCollected,
        rating: collectors.rating,
        trainingProgress: collectors.trainingProgress,
        createdAt: collectors.createdAt,
      })
      .from(collectors)
      .leftJoin(users, eq(collectors.userId, users.id))
      .orderBy(desc(collectors.createdAt));
      
      // Aplicar filtros si se proporcionan
      if (status && status !== 'all') {
        query = query.where(eq(collectors.status, status as string));
      }
      
      if (dateFrom && dateTo) {
        query = query.where(
          between(
            collectors.createdAt, 
            new Date(dateFrom as string), 
            new Date(dateTo as string)
          )
        );
      }
      
      if (search) {
        query = query.where(
          or(
            like(users.fullName, `%${search}%`),
            like(users.email, `%${search}%`)
          )
        );
      }
      
      // Ejecutar la consulta
      const collectorsData = await query;
      
      // Formatear datos para la exportación
      const data = collectorsData.map(collector => ({
        id: collector.id,
        name: collector.name,
        email: collector.email,
        phone: collector.phone || 'N/A',
        status: collector.status,
        walletBalance: collector.walletBalance ? `$${parseFloat(collector.walletBalance).toFixed(2)}` : '$0.00',
        totalCollected: collector.totalCollected ? `$${parseFloat(collector.totalCollected).toFixed(2)}` : '$0.00',
        rating: collector.rating || 'N/A',
        trainingProgress: `${collector.trainingProgress || 0}%`,
        createdAt: collector.createdAt ? format(new Date(collector.createdAt), 'yyyy-MM-dd') : 'N/A',
      }));
      
      // Definir las columnas para la exportación
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Nombre', key: 'name', width: 25 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Teléfono', key: 'phone', width: 15 },
        { header: 'Estado', key: 'status', width: 15 },
        { header: 'Balance', key: 'walletBalance', width: 15 },
        { header: 'Total Recolectado', key: 'totalCollected', width: 15 },
        { header: 'Calificación', key: 'rating', width: 15 },
        { header: 'Progreso de Capacitación', key: 'trainingProgress', width: 20 },
        { header: 'Fecha de Registro', key: 'createdAt', width: 15 }
      ];
      
      // Configurar las opciones de exportación
      const exportOptions = {
        filename: `recolectores_${format === 'pdf' ? 'reporte' : 'datos'}_${format(new Date(), 'yyyyMMdd')}`,
        columns,
        data,
        title: 'Reporte de Recolectores',
        subtitle: `Generado el ${format(new Date(), 'dd/MM/yyyy')}`,
        footerText: 'Association Khouna',
        orientation: 'landscape' as 'landscape' | 'portrait'
      };
      
      // Realizar la exportación
      await exportService.exportData(req, res, format as 'csv' | 'excel' | 'pdf', exportOptions);
      
    } catch (error) {
      console.error('Error exportando recolectores:', error);
      res.status(500).json({ error: 'Error exportando recolectores' });
    }
  },
  
  /**
   * Exporta la lista de donaciones
   */
  async exportDonations(req: Request, res: Response) {
    try {
      const { format = "csv" } = req.query;
      const { collectorId, dateFrom, dateTo, search } = req.query;
      
      // Construir la consulta con filtros opcionales
      let query = db.select({
        id: donations.id,
        amount: donations.amount,
        donorName: donations.donorName,
        donorEmail: donations.donorEmail,
        paymentMethod: donations.paymentMethod,
        collectorId: donations.collectorId,
        collectorName: users.fullName,
        status: donations.status,
        createdAt: donations.createdAt,
      })
      .from(donations)
      .leftJoin(collectors, eq(donations.collectorId, collectors.id))
      .leftJoin(users, eq(collectors.userId, users.id))
      .orderBy(desc(donations.createdAt));
      
      // Aplicar filtros si se proporcionan
      if (collectorId && collectorId !== 'all') {
        query = query.where(eq(donations.collectorId, parseInt(collectorId as string)));
      }
      
      if (dateFrom && dateTo) {
        query = query.where(
          between(
            donations.createdAt, 
            new Date(dateFrom as string), 
            new Date(dateTo as string)
          )
        );
      }
      
      if (search) {
        query = query.where(
          or(
            like(donations.donorName, `%${search}%`),
            like(donations.donorEmail, `%${search}%`)
          )
        );
      }
      
      // Ejecutar la consulta
      const donationsData = await query;
      
      // Formatear datos para la exportación
      const data = donationsData.map(donation => ({
        id: donation.id,
        amount: donation.amount ? `$${parseFloat(donation.amount).toFixed(2)}` : '$0.00',
        donorName: donation.donorName,
        donorEmail: donation.donorEmail || 'N/A',
        paymentMethod: donation.paymentMethod,
        collectorId: donation.collectorId || 'N/A',
        collectorName: donation.collectorName || 'N/A',
        status: donation.status,
        createdAt: donation.createdAt ? format(new Date(donation.createdAt), 'yyyy-MM-dd') : 'N/A',
      }));
      
      // Definir las columnas para la exportación
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Monto', key: 'amount', width: 15 },
        { header: 'Donante', key: 'donorName', width: 25 },
        { header: 'Email', key: 'donorEmail', width: 25 },
        { header: 'Método de Pago', key: 'paymentMethod', width: 20 },
        { header: 'ID Recolector', key: 'collectorId', width: 15 },
        { header: 'Recolector', key: 'collectorName', width: 25 },
        { header: 'Estado', key: 'status', width: 15 },
        { header: 'Fecha', key: 'createdAt', width: 15 }
      ];
      
      // Configurar las opciones de exportación
      const exportOptions = {
        filename: `donaciones_${format === 'pdf' ? 'reporte' : 'datos'}_${format(new Date(), 'yyyyMMdd')}`,
        columns,
        data,
        title: 'Reporte de Donaciones',
        subtitle: `Generado el ${format(new Date(), 'dd/MM/yyyy')}`,
        footerText: 'Association Khouna',
        orientation: 'landscape' as 'landscape' | 'portrait'
      };
      
      // Realizar la exportación
      await exportService.exportData(req, res, format as 'csv' | 'excel' | 'pdf', exportOptions);
      
    } catch (error) {
      console.error('Error exportando donaciones:', error);
      res.status(500).json({ error: 'Error exportando donaciones' });
    }
  },
  
  /**
   * Exporta la lista de pagos a recolectores
   */
  async exportPayments(req: Request, res: Response) {
    try {
      const { format = "csv" } = req.query;
      const { collectorId, dateFrom, dateTo, paymentMethod } = req.query;
      
      // Construir la consulta con filtros opcionales
      let query = db.select({
        id: collectorPayments.id,
        amount: collectorPayments.amount,
        paymentMethod: collectorPayments.paymentMethod,
        paymentDate: collectorPayments.paymentDate,
        reference: collectorPayments.reference,
        notes: collectorPayments.notes,
        collectorId: collectorPayments.collectorId,
        collectorName: users.fullName,
        createdAt: collectorPayments.createdAt,
      })
      .from(collectorPayments)
      .leftJoin(collectors, eq(collectorPayments.collectorId, collectors.id))
      .leftJoin(users, eq(collectors.userId, users.id))
      .orderBy(desc(collectorPayments.paymentDate));
      
      // Aplicar filtros si se proporcionan
      if (collectorId && collectorId !== 'all') {
        query = query.where(eq(collectorPayments.collectorId, parseInt(collectorId as string)));
      }
      
      if (paymentMethod && paymentMethod !== 'all') {
        query = query.where(eq(collectorPayments.paymentMethod, paymentMethod as string));
      }
      
      if (dateFrom && dateTo) {
        query = query.where(
          between(
            collectorPayments.paymentDate, 
            new Date(dateFrom as string), 
            new Date(dateTo as string)
          )
        );
      }
      
      // Ejecutar la consulta
      const paymentsData = await query;
      
      // Formatear datos para la exportación
      const data = paymentsData.map(payment => ({
        id: payment.id,
        amount: payment.amount ? `$${parseFloat(payment.amount).toFixed(2)}` : '$0.00',
        paymentMethod: payment.paymentMethod,
        paymentDate: payment.paymentDate ? format(new Date(payment.paymentDate), 'yyyy-MM-dd') : 'N/A',
        reference: payment.reference || 'N/A',
        collectorId: payment.collectorId,
        collectorName: payment.collectorName || 'N/A',
        notes: payment.notes || 'N/A',
        createdAt: payment.createdAt ? format(new Date(payment.createdAt), 'yyyy-MM-dd') : 'N/A',
      }));
      
      // Definir las columnas para la exportación
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Monto', key: 'amount', width: 15 },
        { header: 'Método de Pago', key: 'paymentMethod', width: 20 },
        { header: 'Fecha de Pago', key: 'paymentDate', width: 15 },
        { header: 'Referencia', key: 'reference', width: 20 },
        { header: 'ID Recolector', key: 'collectorId', width: 15 },
        { header: 'Recolector', key: 'collectorName', width: 25 },
        { header: 'Notas', key: 'notes', width: 30 },
        { header: 'Fecha de Registro', key: 'createdAt', width: 15 }
      ];
      
      // Configurar las opciones de exportación
      const exportOptions = {
        filename: `pagos_recolectores_${format === 'pdf' ? 'reporte' : 'datos'}_${format(new Date(), 'yyyyMMdd')}`,
        columns,
        data,
        title: 'Reporte de Pagos a Recolectores',
        subtitle: `Generado el ${format(new Date(), 'dd/MM/yyyy')}`,
        footerText: 'Association Khouna',
        orientation: 'landscape' as 'landscape' | 'portrait'
      };
      
      // Realizar la exportación
      await exportService.exportData(req, res, format as 'csv' | 'excel' | 'pdf', exportOptions);
      
    } catch (error) {
      console.error('Error exportando pagos:', error);
      res.status(500).json({ error: 'Error exportando pagos' });
    }
  },
  
  /**
   * Exporta la lista de candidatos
   */
  async exportApplicants(req: Request, res: Response) {
    try {
      const { format = "csv" } = req.query;
      const { status, dateFrom, dateTo, search } = req.query;
      
      // Construir la consulta con filtros opcionales
      let query = db.select({
        id: applicants.id,
        fullName: applicants.fullName,
        email: applicants.email,
        phone: applicants.phone,
        source: applicants.source,
        status: applicants.status,
        indeedJobId: applicants.indeedJobId,
        resumeUrl: applicants.resumeUrl,
        createdAt: applicants.createdAt,
      })
      .from(applicants)
      .orderBy(desc(applicants.createdAt));
      
      // Aplicar filtros si se proporcionan
      if (status && status !== 'all') {
        query = query.where(eq(applicants.status, status as string));
      }
      
      if (dateFrom && dateTo) {
        query = query.where(
          between(
            applicants.createdAt, 
            new Date(dateFrom as string), 
            new Date(dateTo as string)
          )
        );
      }
      
      if (search) {
        query = query.where(
          or(
            like(applicants.fullName, `%${search}%`),
            like(applicants.email, `%${search}%`)
          )
        );
      }
      
      // Ejecutar la consulta
      const applicantsData = await query;
      
      // Formatear datos para la exportación
      const data = applicantsData.map(applicant => ({
        id: applicant.id,
        fullName: applicant.fullName,
        email: applicant.email,
        phone: applicant.phone || 'N/A',
        source: applicant.source || 'Directo',
        status: applicant.status,
        indeedJobId: applicant.indeedJobId || 'N/A',
        hasResume: applicant.resumeUrl ? 'Sí' : 'No',
        createdAt: applicant.createdAt ? format(new Date(applicant.createdAt), 'yyyy-MM-dd') : 'N/A',
      }));
      
      // Definir las columnas para la exportación
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Nombre Completo', key: 'fullName', width: 25 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Teléfono', key: 'phone', width: 15 },
        { header: 'Fuente', key: 'source', width: 15 },
        { header: 'Estado', key: 'status', width: 15 },
        { header: 'ID Trabajo Indeed', key: 'indeedJobId', width: 20 },
        { header: 'Tiene CV', key: 'hasResume', width: 10 },
        { header: 'Fecha de Aplicación', key: 'createdAt', width: 15 }
      ];
      
      // Configurar las opciones de exportación
      const exportOptions = {
        filename: `candidatos_${format === 'pdf' ? 'reporte' : 'datos'}_${format(new Date(), 'yyyyMMdd')}`,
        columns,
        data,
        title: 'Reporte de Candidatos',
        subtitle: `Generado el ${format(new Date(), 'dd/MM/yyyy')}`,
        footerText: 'Association Khouna',
        orientation: 'landscape' as 'landscape' | 'portrait'
      };
      
      // Realizar la exportación
      await exportService.exportData(req, res, format as 'csv' | 'excel' | 'pdf', exportOptions);
      
    } catch (error) {
      console.error('Error exportando candidatos:', error);
      res.status(500).json({ error: 'Error exportando candidatos' });
    }
  },
  
  /**
   * Exporta la estadística de progreso de capacitación
   */
  async exportTrainingProgress(req: Request, res: Response) {
    try {
      const { format = "csv" } = req.query;
      const { trainingId } = req.query;
      
      // Construir la consulta con filtros opcionales
      let query = db.select({
        id: trainingProgress.id,
        collectorId: trainingProgress.collectorId,
        collectorName: users.fullName,
        trainingId: trainingProgress.trainingId,
        percentComplete: trainingProgress.percentComplete,
        certified: trainingProgress.certified,
        completedAt: trainingProgress.completedAt,
        createdAt: trainingProgress.createdAt,
      })
      .from(trainingProgress)
      .leftJoin(collectors, eq(trainingProgress.collectorId, collectors.id))
      .leftJoin(users, eq(collectors.userId, users.id))
      .orderBy(desc(trainingProgress.createdAt));
      
      // Aplicar filtros si se proporcionan
      if (trainingId && trainingId !== 'all') {
        query = query.where(eq(trainingProgress.trainingId, parseInt(trainingId as string)));
      }
      
      // Ejecutar la consulta
      const progressData = await query;
      
      // Formatear datos para la exportación
      const data = progressData.map(progress => ({
        id: progress.id,
        collectorId: progress.collectorId,
        collectorName: progress.collectorName || 'N/A',
        trainingId: progress.trainingId,
        percentComplete: `${progress.percentComplete || 0}%`,
        status: progress.certified ? 'Certificado' : (progress.percentComplete === 100 ? 'Completado' : 'En progreso'),
        completedAt: progress.completedAt ? format(new Date(progress.completedAt), 'yyyy-MM-dd') : 'N/A',
        createdAt: progress.createdAt ? format(new Date(progress.createdAt), 'yyyy-MM-dd') : 'N/A',
      }));
      
      // Definir las columnas para la exportación
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'ID Recolector', key: 'collectorId', width: 15 },
        { header: 'Recolector', key: 'collectorName', width: 25 },
        { header: 'ID Capacitación', key: 'trainingId', width: 15 },
        { header: 'Progreso', key: 'percentComplete', width: 15 },
        { header: 'Estado', key: 'status', width: 15 },
        { header: 'Fecha de Finalización', key: 'completedAt', width: 20 },
        { header: 'Fecha de Inicio', key: 'createdAt', width: 20 }
      ];
      
      // Configurar las opciones de exportación
      const exportOptions = {
        filename: `progreso_capacitacion_${format === 'pdf' ? 'reporte' : 'datos'}_${format(new Date(), 'yyyyMMdd')}`,
        columns,
        data,
        title: 'Reporte de Progreso de Capacitación',
        subtitle: `Generado el ${format(new Date(), 'dd/MM/yyyy')}`,
        footerText: 'Association Khouna',
        orientation: 'portrait' as 'landscape' | 'portrait'
      };
      
      // Realizar la exportación
      await exportService.exportData(req, res, format as 'csv' | 'excel' | 'pdf', exportOptions);
      
    } catch (error) {
      console.error('Error exportando progreso de capacitación:', error);
      res.status(500).json({ error: 'Error exportando progreso de capacitación' });
    }
  }
};