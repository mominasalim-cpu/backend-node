import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import { CosmosClient } from "@azure/cosmos";
import { ManagedIdentityCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

const vault = new SecretClient(
  "https://kv-momina2212.vault.azure.net",
  new ManagedIdentityCredential()
);
const uri = (await vault.getSecret("COSMOS-URI")).value;
const key = (await vault.getSecret("COSMOS-KEY")).value;
const container = new CosmosClient({ endpoint: uri, key })
  .database("schooldb").container("students");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/students", async (req, res) => {
  const { resources } = await container.items.readAll().fetchAll();
  res.json(resources);
});

app.post("/students", async (req, res) => {
  const { name, course } = req.body;
  const { resource } = await container.items.create({ id: randomUUID(), name, course });
  res.status(201).json(resource);
});

app.put("/students/:id", async (req, res) => {
  const { id } = req.params;
  const { name, course } = req.body;
  const { resource } = await container.item(id, id).replace({ id, name, course });
  res.json(resource);
});

app.delete("/students/:id", async (req, res) => {
  const { id } = req.params;
  await container.item(id, id).delete();
  res.json({ message: "deleted" });
});

app.listen(3000, () => console.log("Running on port 3000"));
