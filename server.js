import express from "express";
import bodyParser from "body-parser";
import fs from "fs";
import { OpenAI } from "openai";

const app = express();
const port = process.env.PORT || 3000;

// Initialise OpenAI (clé API dans les variables d'environnement sur Render !)
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public")); // pour les fichiers HTML/CSS

// Routes
app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "public" });
});

app.post("/ask", async (req, res) => {
  const question = req.body.message;

  // Sauvegarde question
  fs.appendFileSync("question.txt", question + "\n", "utf8");

  // Appel API OpenAI
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Tu es un assistant utile." },
      { role: "user", content: question },
    ],
  });

  const reponse = completion.choices[0].message.content;

  // Sauvegarde réponse
  fs.appendFileSync("reponse.txt", reponse + "\n", "utf8");

  res.send(reponse);
});

// Téléchargement des fichiers
app.get("/download/questions", (req, res) => {
  res.download("question.txt");
});

app.get("/download/reponses", (req, res) => {
  res.download("reponse.txt");
});

app.listen(port, () => {
  console.log(`✅ Serveur en ligne sur http://localhost:${port}`);
});
