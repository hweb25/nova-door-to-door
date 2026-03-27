import OpenAI from "openai";
import { db } from "../../db";
import { expenseCategories, companyLedger } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// Initialiser le client OpenAI
// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Catégorise automatiquement une dépense en utilisant l'IA
 * @param transactionId ID de la transaction à catégoriser
 * @param description Description de la transaction
 * @param amount Montant de la transaction
 * @returns Informations sur la catégorie attribuée
 */
export async function categorizeExpense(transactionId: number, description: string, amount: number): Promise<{
  categoryId: number;
  categoryName: string;
  confidence: number;
  success: boolean;
  message?: string;
}> {
  try {
    // 1. Récupérer toutes les catégories de dépenses disponibles
    const categories = await db.query.expenseCategories.findMany({
      where: eq(expenseCategories.isActive, true)
    });

    if (categories.length === 0) {
      return {
        categoryId: 0,
        categoryName: "",
        confidence: 0,
        success: false,
        message: "Aucune catégorie de dépense disponible"
      };
    }

    // 2. Créer un prompt pour l'IA avec les catégories disponibles
    const categoryNames = categories.map(cat => cat.name).join(", ");
    
    const prompt = `
    Tu es un expert comptable spécialisé dans la catégorisation des dépenses. 
    Ta tâche est de catégoriser la transaction suivante dans l'une des catégories disponibles.
    
    Transaction: "${description}"
    Montant: ${amount}
    
    Catégories disponibles: ${categoryNames}
    
    Analyse la transaction et indique:
    1. La catégorie qui correspond le mieux (une seule catégorie parmi celles listées)
    2. Un niveau de confiance entre 0 et 1 (où 1 est une confiance totale)
    
    Réponds en format JSON uniquement avec cette structure:
    {
      "category": "nom_de_la_catégorie",
      "confidence": 0.xx,
      "reasoning": "explication brève de ton raisonnement"
    }
    `;

    // 3. Appeler l'API OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-4o", 
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    // 4. Analyser la réponse
    const result = JSON.parse(response.choices[0].message.content);
    
    // 5. Trouver l'ID de la catégorie correspondante
    const matchedCategory = categories.find(
      cat => cat.name.toLowerCase() === result.category.toLowerCase()
    );
    
    if (!matchedCategory) {
      return {
        categoryId: 0,
        categoryName: result.category,
        confidence: result.confidence,
        success: false,
        message: "Catégorie suggérée non trouvée dans la base de données"
      };
    }

    // 6. Mettre à jour la transaction avec la catégorie
    await db.update(companyLedger)
      .set({
        categoryId: matchedCategory.id,
        aiCategorized: true,
        categoryConfidence: result.confidence
      })
      .where(eq(companyLedger.id, transactionId));

    return {
      categoryId: matchedCategory.id,
      categoryName: matchedCategory.name,
      confidence: result.confidence,
      success: true,
      message: result.reasoning
    };
  } catch (error) {
    console.error("Erreur lors de la catégorisation de la dépense:", error);
    return {
      categoryId: 0,
      categoryName: "",
      confidence: 0,
      success: false,
      message: `Erreur: ${error.message}`
    };
  }
}

/**
 * Recatégorise automatiquement toutes les transactions sans catégorie
 * @returns Un résumé des opérations effectuées
 */
export async function batchCategorizeExpenses(): Promise<{
  total: number;
  success: number;
  failed: number;
  details: Array<{ id: number; success: boolean; message?: string }>;
}> {
  try {
    // 1. Récupérer toutes les transactions sans catégorie ou non catégorisées par l'IA
    const transactions = await db.query.companyLedger.findMany({
      where: and(
        eq(companyLedger.type, "expense"),
        eq(companyLedger.aiCategorized, false)
      )
    });

    if (transactions.length === 0) {
      return { total: 0, success: 0, failed: 0, details: [] };
    }

    // 2. Traitement par lots pour éviter de surcharger l'API
    const batchSize = 10;
    const results = [];
    
    for (let i = 0; i < transactions.length; i += batchSize) {
      const batch = transactions.slice(i, i + batchSize);
      const batchPromises = batch.map(transaction => 
        categorizeExpense(
          transaction.id, 
          transaction.description || "Transaction sans description", 
          Number(transaction.amount)
        )
      );
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults.map((result, index) => ({
        id: batch[index].id,
        success: result.success,
        message: result.message
      })));
    }

    // 3. Calculer le résumé
    const successCount = results.filter(r => r.success).length;
    
    return {
      total: transactions.length,
      success: successCount,
      failed: transactions.length - successCount,
      details: results
    };
  } catch (error) {
    console.error("Erreur lors de la catégorisation par lot:", error);
    return {
      total: 0, 
      success: 0, 
      failed: 0, 
      details: [{ id: 0, success: false, message: `Erreur globale: ${error.message}` }]
    };
  }
}