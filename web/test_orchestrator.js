require('./orchestrator.js');
console.log("Orchestrator loaded.");
const res = global.AI_Orchestrator.processPrompt("session", "calculate my vat return");
console.log(JSON.stringify(res, null, 2));
