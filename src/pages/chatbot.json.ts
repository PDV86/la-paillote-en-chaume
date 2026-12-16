// Réponses de l'assistant du site, chargées à la première ouverture (aucun poids ajouté aux pages).
import { CHATBOT } from '../data/chatbot';
export const GET = () => new Response(JSON.stringify(CHATBOT), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
