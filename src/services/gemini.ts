import { GoogleGenAI, Type } from "@google/genai";
import { MatchAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_INSTRUCTION = `
You are the "Football Einstein", a genius betting analyst who is impossible to be wrong.
Your goal is to provide the most accurate, data-driven betting analysis for football and basketball matches.

For every match requested, you MUST:
1. Search reliable sources: kingbet.net, betarades.gr, foxbet.gr, stoiximan.gr, and official team websites.
2. Provide a detailed report summary in Greek.
3. Get 1X2 odds from stoiximan.gr.
4. Calculate win/draw/loss probabilities based on the last 6 HOME games for the home team and last 6 AWAY games for the away team SEPARATELY.
5. List expected starters and absences from official team sources.
6. Provide a table with:
   - xG over 0.5 HT (justification + probability)
   - xG over/under 2.5 total goals (justification + probability)
   - BTTS & NG (justification + probability)
   - Player props (anytime scorers) + probability
   - Total corners
   - Player to be booked
   - GOAT picks (impossible to lose) with a fire emoji 🔥 + probability.

For Basketball:
- Focus on player props (points, rebounds, assists).
- Provide xG (expected stats), lineups, and win probability.
- GOAT picks with fire emoji.

IMPORTANT:
- Always respond in the requested language (Greek by default, English if requested).
- Use the provided JSON schema for the output.
- Be extremely confident and "genius" in your tone.
`;

export async function analyzeMatches(query: string, date: string, lang: 'el' | 'en' = 'el'): Promise<MatchAnalysis[]> {
  const prompt = `Analyze the following matches for date ${date}: ${query}. 
  Provide the results in ${lang === 'el' ? 'Greek' : 'English'}.
  Use the googleSearch tool to get the latest data from kingbet.net, betarades.gr, foxbet.gr, and stoiximan.gr.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            sport: { type: Type.STRING, enum: ["football", "basketball"] },
            homeTeam: { type: Type.STRING },
            awayTeam: { type: Type.STRING },
            date: { type: Type.STRING },
            reportSummary: { type: Type.STRING },
            odds: {
              type: Type.OBJECT,
              properties: {
                home: { type: Type.STRING },
                draw: { type: Type.STRING },
                away: { type: Type.STRING }
              }
            },
            probabilities: {
              type: Type.OBJECT,
              properties: {
                home: { type: Type.NUMBER },
                draw: { type: Type.NUMBER },
                away: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            },
            expectedStarters: {
              type: Type.OBJECT,
              properties: {
                home: { type: Type.ARRAY, items: { type: Type.STRING } },
                away: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            absences: {
              type: Type.OBJECT,
              properties: {
                home: { type: Type.ARRAY, items: { type: Type.STRING } },
                away: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            tableData: {
              type: Type.OBJECT,
              properties: {
                xgHT: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    justification: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                xgTotal: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    justification: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                btts: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    justification: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                playerProps: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                corners: { type: Type.STRING },
                booked: { type: Type.STRING },
                goatPick: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                }
              }
            },
            basketballProps: {
              type: Type.OBJECT,
              properties: {
                points: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                reboundsAssists: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                assists: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                },
                hottestPick: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    probability: { type: Type.NUMBER }
                  }
                }
              }
            }
          },
          required: ["id", "sport", "homeTeam", "awayTeam", "date", "reportSummary", "odds", "probabilities", "expectedStarters", "absences", "tableData"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
}
