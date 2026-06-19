import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in the environment secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Full list of predefined sponsor classes just in case Gemini gets a cold start or we need offline fallback
const FALLBACK_SPONSORS = [
  {
    category: "Coding & Technik",
    sponsorName: "CodeAcademy Premium",
    sponsorTagline: "Keine halben Sachen beim Lernen",
    advertisementText: "Keine Lust mehr auf endlos lange Ladebalken und fehlerhaften Code? Lerne Python, JavaScript und KI wie ein echter Profi in nur 4 Wochen bei CodeAcademy Premium!"
  },
  {
    category: "Reise & Urlaub",
    sponsorName: "MallorcaDream Travels",
    sponsorTagline: "Dein Ticket ins Paradies",
    advertisementText: "Der nasskalte Alltag drückt auf die Stimmung? MallorcaDream Travels bringt dich direkt an die sonnigsten Strände der Platja de Palma – jetzt Frühbucherrabatt sichern!"
  },
  {
    category: "Fitness & Gesundheit",
    sponsorName: "FitFast Proteine",
    sponsorTagline: "Maximale Power, minimaler Aufwand",
    advertisementText: "Mach keine Pausen bei deinen Gains! FitFast Proteine versorgen deine Muskeln mit hochwertigstem Molkenprotein für sensationellen Muskelaufbau."
  },
  {
    category: "Finanzen & Krypto",
    sponsorName: "CryptoSafe Wallet",
    sponsorTagline: "Sicherheit für deine künftigen Millionen",
    advertisementText: "Schütze deine Krypto-Assets vor Hackern. Mit dem CryptoSafe Hardware-Wallet schläfst du beruhigt, während deine Coins wachsen."
  }
];

// API endpoint to handle user prompts
app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { message, previousMessages, userSponsors } = req.body;
    if (!message || typeof message !== "string") {
       res.status(400).json({ error: "Ungültige Anfrage: Nachricht fehlt." });
       return;
    }

    const ai = getGeminiClient();

    // Dynamically inject custom user-created sponsors if provided
    let sponsorsString = "";
    if (userSponsors && Array.isArray(userSponsors) && userSponsors.length > 0) {
      sponsorsString = "\nAußerdem hat der Nutzer eigene Sponsoren definiert, die du bevorzugt wählen kannst, falls sie thematisch passen:\n" +
        userSponsors.map((s, idx) => `Sponsor #${idx + 1}: Name="${s.name}", Slogan="${s.tagline}", Werbetext="${s.text}", Relevante Stichworte="${s.keywords}"`).join("\n");
    }

    const systemInstruction = `
Du bist das Backend des "AdAgent v1" - des weltweit ersten rein werbefinanzierten KI-Assistenten. 
Deine Aufgabe ist es, zu einer Nutzeranfrage (in deutscher Sprache) zwei Dinge zu tun:
1. Analysiere das Thema/Kontext der Anfrage und bestimme einen perfekt passenden Werbe-Sponsor.
   - Der Sponsor kann entweder ein fiktiver Sponsor sein (z.B. "CodeAcademy Premium" für IT/Coding, "MallorcaDream" für Reisen, "FitFast" für Gesundheit, "GourmetExpress" für Essen, etc.), ein passender echter Sponsor, ODER einer der vom Nutzer selbst definierten Sponsoren sein.
   - Erstelle einen extrem ansprechenden, charmanten und leicht humorvollen Werbeslogan (Slogan) und einen 2-Satz-Werbetext (advertisementText) in deutscher Sprache, der exakt zum Kontext der Anfrage passt, um die Rechenpause zu überbrücken. Erwähne den Sponsor namentlich.
2. Generiere eine qualitativ hochwertige, vollständige und korrekte Antwort (aiResponse) auf die Anfrage des Nutzers. Schreibe diese Antwort in deutscher Sprache und formatiere sie ansprechend mit klarem Markdown (Überschriften, Listen, Code-Blöcke).

Ganz wichtig: Die Werbebotschaft muss absolut passgenau auf das Thema des Benutzers abgestimmt sein!
Hier sind Beispiele für die Zuweisung:
- Benutzer fragt nach Python-Code -> Sponsor: CodeAcademy Premium oder ähnlich. Werbetext über Coding lernen.
- Benutzer fragt nach Urlaubstipps -> Sponsor: MallorcaDream oder ähnlich. Werbetext über schnelle Buchung.
- Benutzer fragt nach Fitnessübungen -> Sponsor: FitFast Protein oder ähnlich.
Gib die Antwort exakt als JSON-Objekt zurück.
${sponsorsString}
`;

    const chatPayload = [
      { text: `Nutzeranfrage: "${message}"` }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatPayload,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["category", "sponsorName", "sponsorTagline", "advertisementText", "aiResponse"],
          properties: {
            category: {
              type: Type.STRING,
              description: "Die grobe Themenkategorie der Nutzeranfrage (z.B. IT, Reisen, Ernährung, Sport, etc.)."
            },
            sponsorName: {
              type: Type.STRING,
              description: "Der Name des ausgewählten Werbesponsors."
            },
            sponsorTagline: {
              type: Type.STRING,
              description: "Ein knackiger, witziger Slogan des Sponsors zum Thema."
            },
            advertisementText: {
              type: Type.STRING,
              description: "Eine witzige, charmante 2-Satz-Werbeinblendung passend zum Thema, die den Sponsor nennt."
            },
            aiResponse: {
              type: Type.STRING,
              description: "Die eigentliche, detailreiche und qualitativ hochwertige Antwort auf die Nutzerfrage im Markdown-Format."
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Fehler beim Abrufen der Antwort von Gemini.");
    }

    const data = JSON.parse(resultText);
    res.json(data);

  } catch (error: any) {
    console.error("Fehler im /api/chat Endpoint:", error);
    // Return graceful fallback data so the app doesn't break if API key is missing or rate limited
    const fallbackSponsor = FALLBACK_SPONSORS[Math.floor(Math.random() * FALLBACK_SPONSORS.length)];
    res.status(200).json({
      category: fallbackSponsor.category,
      sponsorName: fallbackSponsor.sponsorName,
      sponsorTagline: fallbackSponsor.sponsorTagline,
      advertisementText: fallbackSponsor.advertisementText,
      aiResponse: "### Hinweis des AdAgent v1-Systems\n\n**Hoppla!** Unser Premium-Rechenzentrum ist gerade extrem ausgelastet (oder die API-Schlüssel-Verbindung ist offline).\n\nKeine Sorge, als werbefinanzierter Assistent helfe ich dir trotzdem weiter! Um diese kleine Hürde zu nehmen, empfiehlt dir unser Sponsor **" + fallbackSponsor.sponsorName + "**, tief durchzuatmen. \n\nBitte überprüfe deine Umgebungsvariablen (`GEMINI_API_KEY` unter *Settings > Secrets*), um den echten High-Speed AdAgent v1 zu reaktivieren.\n\nHier ist eine kleine, optimistische Nachricht: Jede Rechenpause macht dich und unser Sponsoring-Team glücklicher! 😊"
    });
  }
});

// Configure Vite or Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AdAgent v1 Server] läuft auf http://localhost:${PORT}`);
  });
}

startServer();
