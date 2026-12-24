import OpenAI from "openai";
import fs from "fs";
import { storage } from "../storage";

// Initialize OpenAI client
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * OpenAI Service for the Association Khouna application
 * Handles all AI interactions including conversation analysis, sentiment detection,
 * and recommendation generation based on donor interactions
 */
export const openaiService = {
  /**
   * Analyze a donor conversation to extract key insights
   * @param recordingPath Path to the audio recording file
   * @param donationId Related donation ID
   */
  async analyzeDonorConversation(recordingPath: string, donationId: number): Promise<{
    success: boolean;
    analysis?: {
      sentiment: string;
      donorInterest: number;
      keyPoints: string[];
      followUpRecommendation: string;
      suggestedAmount?: number;
    };
    error?: string;
  }> {
    try {
      // Check if recording file exists
      if (!fs.existsSync(recordingPath)) {
        return {
          success: false,
          error: "Recording file not found"
        };
      }

      // 1. First transcribe the audio using Whisper
      const audioReadStream = fs.createReadStream(recordingPath);
      const transcription = await openai.audio.transcriptions.create({
        file: audioReadStream,
        model: "whisper-1",
      });

      if (!transcription.text) {
        return {
          success: false,
          error: "Failed to transcribe the audio"
        };
      }

      // 2. Analyze the transcribed text using GPT-4o
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content:
              "You are an expert in nonprofit fundraising conversations. Analyze this transcription of a conversation between a donation collector and a potential donor. Extract the following information in JSON format: sentiment (positive/neutral/negative), donorInterest (1-10 scale), keyPoints (array of up to 5 key discussion points), followUpRecommendation (suggestion for next steps), suggestedAmount (if a specific donation amount was discussed or could be appropriate based on the conversation)."
          },
          {
            role: "user",
            content: transcription.text
          }
        ],
        response_format: { type: "json_object" }
      });

      // Parse the analysis results
      const analysis = JSON.parse(response.choices[0].message.content);

      // Save the analysis to the database - we'll create or update a record in the donation_recordings table
      await storage.saveDonorConversationAnalysis(donationId, {
        transcription: transcription.text,
        sentiment: analysis.sentiment,
        donorInterest: analysis.donorInterest,
        keyPoints: analysis.keyPoints.join("; "),
        followUpRecommendation: analysis.followUpRecommendation,
        suggestedAmount: analysis.suggestedAmount
      });

      return {
        success: true,
        analysis
      };
    } catch (error) {
      console.error("Error analyzing donor conversation:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      };
    }
  },

  /**
   * Generate a personalized follow-up message for a donor
   * based on previous conversations and donation history
   */
  async generateFollowUpMessage(donorName: string, previousInteractions: string[]): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a fundraising specialist for a nonprofit organization. Create a personalized follow-up message for a donor based on their previous interactions and donation history."
          },
          {
            role: "user",
            content: `Donor name: ${donorName}\nPrevious interactions: ${previousInteractions.join("\n")}\n\nPlease generate a personalized follow-up message that acknowledges their past support and encourages continued engagement with our nonprofit.`
          }
        ],
        max_tokens: 300
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error("Error generating follow-up message:", error);
      return "Thank you for your support. We appreciate your contribution to our cause.";
    }
  },

  /**
   * Summarize donor conversations for reporting purposes
   */
  async summarizeDonorConversations(transcriptions: string[]): Promise<string> {
    if (transcriptions.length === 0) {
      return "No conversations to summarize.";
    }

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a data analyst for a nonprofit organization. Create a concise summary of multiple donor conversations, highlighting common themes, interests, concerns, and opportunities for improvement."
          },
          {
            role: "user",
            content: `Here are transcriptions of ${transcriptions.length} donor conversations:\n\n${transcriptions.join("\n\n====================\n\n")}\n\nPlease provide a summary of key insights.`
          }
        ],
        max_tokens: 500
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error("Error summarizing conversations:", error);
      return "Could not generate summary due to an error.";
    }
  }
};