import { Request, Response } from "express";
import { db } from "@db";
import { count, desc, eq, sql } from "drizzle-orm";
import { collectors, dailyReconciliation, agentDailyDonations } from "@shared/schema";

// API route handler for getting all reconciliations
export async function getAllReconciliations(req: Request, res: Response) {
  try {
    const reconciliations = await db.query.dailyReconciliation.findMany({
      orderBy: [desc(dailyReconciliation.date)],
      with: {
        agentDonations: true
      }
    });
    
    res.json(reconciliations);
  } catch (error) {
    console.error("Error fetching reconciliations:", error);
    res.status(500).json({ error: "Failed to fetch reconciliations" });
  }
}

// API route handler for getting a reconciliation by ID
export async function getReconciliationById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid reconciliation ID" });
    }
    
    const reconciliation = await db.query.dailyReconciliation.findFirst({
      where: eq(dailyReconciliation.id, id),
      with: {
        agentDonations: {
          with: {
            agent: {
              with: {
                user: true
              }
            }
          }
        }
      }
    });
    
    if (!reconciliation) {
      return res.status(404).json({ error: "Reconciliation not found" });
    }
    
    res.json(reconciliation);
  } catch (error) {
    console.error("Error fetching reconciliation:", error);
    res.status(500).json({ error: "Failed to fetch reconciliation" });
  }
}

// API route handler for creating a new reconciliation
export async function createReconciliation(req: Request, res: Response) {
  try {
    const { date, notes } = req.body;
    
    // Format data for insertion
    const reconciliationData = {
      date: new Date(date),
      notes: notes || null,
      status: "open",
      totalCashExpected: "0.00",
      totalCashReceived: "0.00",
      totalCardExpected: "0.00",
      totalCheckExpected: "0.00",
      totalCheckReceived: "0.00",
      totalTransferExpected: "0.00",
      discrepancyAmount: "0.00"
    };
    
    // Check if a reconciliation already exists for this date
    const existingReconciliation = await db.query.dailyReconciliation.findFirst({
      where: sql`DATE(${dailyReconciliation.date}) = DATE(${reconciliationData.date})`
    });
    
    if (existingReconciliation) {
      return res.status(400).json({ 
        error: "A reconciliation already exists for this date", 
        existingId: existingReconciliation.id 
      });
    }
    
    // Insert new reconciliation
    const [newReconciliation] = await db.insert(dailyReconciliation)
      .values(reconciliationData)
      .returning();
    
    res.status(201).json(newReconciliation);
  } catch (error) {
    console.error("Error creating reconciliation:", error);
    res.status(500).json({ error: "Failed to create reconciliation" });
  }
}

// API route handler for updating a reconciliation
export async function updateReconciliation(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid reconciliation ID" });
    }
    
    const { status, notes } = req.body;
    
    // Check if reconciliation exists
    const existingReconciliation = await db.query.dailyReconciliation.findFirst({
      where: eq(dailyReconciliation.id, id)
    });
    
    if (!existingReconciliation) {
      return res.status(404).json({ error: "Reconciliation not found" });
    }
    
    // Update reconciliation
    const [updatedReconciliation] = await db.update(dailyReconciliation)
      .set({
        status: status || existingReconciliation.status,
        notes: notes !== undefined ? notes : existingReconciliation.notes,
        updatedAt: new Date()
      })
      .where(eq(dailyReconciliation.id, id))
      .returning();
    
    res.json(updatedReconciliation);
  } catch (error) {
    console.error("Error updating reconciliation:", error);
    res.status(500).json({ error: "Failed to update reconciliation" });
  }
}

// API route handler for adding an agent donation to a reconciliation
export async function addAgentDonation(req: Request, res: Response) {
  try {
    const reconciliationId = Number(req.params.id);
    if (isNaN(reconciliationId)) {
      return res.status(400).json({ error: "Invalid reconciliation ID" });
    }
    
    const {
      agentId,
      expectedCashAmount,
      receivedCashAmount,
      expectedCardAmount,
      expectedCheckAmount,
      receivedCheckAmount,
      expectedTransferAmount,
      notes,
      status
    } = req.body;
    
    // Check if reconciliation exists
    const reconciliation = await db.query.dailyReconciliation.findFirst({
      where: eq(dailyReconciliation.id, reconciliationId)
    });
    
    if (!reconciliation) {
      return res.status(404).json({ error: "Reconciliation not found" });
    }
    
    // Check if agent exists
    const agentExists = await db.query.collectors.findFirst({
      where: eq(collectors.id, Number(agentId))
    });
    
    if (!agentExists) {
      return res.status(404).json({ error: "Agent not found" });
    }
    
    // Check if this agent already has a donation record for this reconciliation
    const existingDonation = await db.query.agentDailyDonations.findFirst({
      where: sql`${agentDailyDonations.reconciliationId} = ${reconciliationId} AND ${agentDailyDonations.agentId} = ${Number(agentId)}`
    });
    
    if (existingDonation) {
      return res.status(400).json({ 
        error: "This agent already has a donation record for this reconciliation",
        existingId: existingDonation.id
      });
    }
    
    // Insert agent donation
    const [newDonation] = await db.insert(agentDailyDonations)
      .values({
        reconciliationId,
        agentId: Number(agentId),
        expectedCashAmount: expectedCashAmount || "0.00",
        receivedCashAmount: receivedCashAmount || "0.00",
        expectedCardAmount: expectedCardAmount || "0.00",
        expectedCheckAmount: expectedCheckAmount || "0.00",
        receivedCheckAmount: receivedCheckAmount || "0.00",
        expectedTransferAmount: expectedTransferAmount || "0.00",
        notes: notes || null,
        status: status || "pending"
      })
      .returning();
    
    // Update reconciliation totals
    await updateReconciliationTotals(reconciliationId);
    
    res.status(201).json(newDonation);
  } catch (error) {
    console.error("Error adding agent donation:", error);
    res.status(500).json({ error: "Failed to add agent donation" });
  }
}

// API route handler for updating an agent donation
export async function updateAgentDonation(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid donation ID" });
    }
    
    const {
      expectedCashAmount,
      receivedCashAmount,
      expectedCardAmount,
      expectedCheckAmount,
      receivedCheckAmount,
      expectedTransferAmount,
      notes,
      status
    } = req.body;
    
    // Check if donation exists
    const existingDonation = await db.query.agentDailyDonations.findFirst({
      where: eq(agentDailyDonations.id, id)
    });
    
    if (!existingDonation) {
      return res.status(404).json({ error: "Donation not found" });
    }
    
    // Update donation
    const [updatedDonation] = await db.update(agentDailyDonations)
      .set({
        expectedCashAmount: expectedCashAmount || existingDonation.expectedCashAmount,
        receivedCashAmount: receivedCashAmount || existingDonation.receivedCashAmount,
        expectedCardAmount: expectedCardAmount || existingDonation.expectedCardAmount,
        expectedCheckAmount: expectedCheckAmount || existingDonation.expectedCheckAmount,
        receivedCheckAmount: receivedCheckAmount || existingDonation.receivedCheckAmount,
        expectedTransferAmount: expectedTransferAmount || existingDonation.expectedTransferAmount,
        notes: notes !== undefined ? notes : existingDonation.notes,
        status: status || existingDonation.status,
        updatedAt: new Date()
      })
      .where(eq(agentDailyDonations.id, id))
      .returning();
    
    // Update reconciliation totals
    await updateReconciliationTotals(existingDonation.reconciliationId);
    
    res.json(updatedDonation);
  } catch (error) {
    console.error("Error updating agent donation:", error);
    res.status(500).json({ error: "Failed to update agent donation" });
  }
}

// API route handler for getting all agents
export async function getAllAgents(req: Request, res: Response) {
  try {
    const allAgents = await db.query.collectors.findMany({
      with: {
        user: true
      },
      orderBy: [desc(collectors.id)]
    });
    
    res.json(allAgents);
  } catch (error) {
    console.error("Error fetching agents:", error);
    res.status(500).json({ error: "Failed to fetch agents" });
  }
}

// Helper function to update reconciliation totals
async function updateReconciliationTotals(reconciliationId: number) {
  try {
    // Get all agent donations for this reconciliation
    const donations = await db.query.agentDailyDonations.findMany({
      where: eq(agentDailyDonations.reconciliationId, reconciliationId)
    });
    
    // Calculate totals
    const totals = donations.reduce((acc, donation) => {
      return {
        totalCashExpected: (parseFloat(acc.totalCashExpected) + parseFloat(donation.expectedCashAmount)).toFixed(2),
        totalCashReceived: (parseFloat(acc.totalCashReceived) + parseFloat(donation.receivedCashAmount)).toFixed(2),
        totalCardExpected: (parseFloat(acc.totalCardExpected) + parseFloat(donation.expectedCardAmount)).toFixed(2),
        totalCheckExpected: (parseFloat(acc.totalCheckExpected) + parseFloat(donation.expectedCheckAmount)).toFixed(2),
        totalCheckReceived: (parseFloat(acc.totalCheckReceived) + parseFloat(donation.receivedCheckAmount)).toFixed(2),
        totalTransferExpected: (parseFloat(acc.totalTransferExpected) + parseFloat(donation.expectedTransferAmount)).toFixed(2),
      };
    }, {
      totalCashExpected: "0.00",
      totalCashReceived: "0.00",
      totalCardExpected: "0.00",
      totalCheckExpected: "0.00",
      totalCheckReceived: "0.00",
      totalTransferExpected: "0.00",
    });
    
    // Calculate discrepancy
    const cashDiscrepancy = (parseFloat(totals.totalCashReceived) - parseFloat(totals.totalCashExpected)).toFixed(2);
    const checkDiscrepancy = (parseFloat(totals.totalCheckReceived) - parseFloat(totals.totalCheckExpected)).toFixed(2);
    const discrepancyAmount = (parseFloat(cashDiscrepancy) + parseFloat(checkDiscrepancy)).toFixed(2);
    
    // Determine status based on discrepancy
    let status = "open";
    if (donations.length > 0) {
      if (parseFloat(discrepancyAmount) === 0) {
        status = "balanced";
      } else {
        status = "unbalanced";
      }
    }
    
    // Update reconciliation
    await db.update(dailyReconciliation)
      .set({
        ...totals,
        discrepancyAmount,
        status,
        updatedAt: new Date()
      })
      .where(eq(dailyReconciliation.id, reconciliationId));
    
    return true;
  } catch (error) {
    console.error("Error updating reconciliation totals:", error);
    return false;
  }
}