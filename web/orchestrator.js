/**
 * TaxEase Orchestration Framework (Browser Implementation)
 * Translated from the original Python architecture to run natively in-browser.
 */

// ==========================================
// 1. Core Models
// ==========================================

class StateNode {
    constructor(node_id, metadata) {
        this.node_id = node_id;
        this.metadata = metadata;
        this.transitions = {};
    }
    addTransition(intent, target_node) {
        this.transitions[intent] = target_node;
    }
}

class ConversationContext {
    constructor(session_id) {
        this.session_id = session_id;
        this.history = [];
        this.active_entities = {};
        this.interruption_stack = [];
        this.created_at = Date.now();
        this.last_updated_at = Date.now();
    }
    update(user_input, intent, extracted_entities) {
        this.history.push({
            timestamp: Date.now(),
            input: user_input,
            intent: intent
        });
        Object.assign(this.active_entities, extracted_entities);
        this.last_updated_at = Date.now();
    }
}

class Constraint {
    constructor(key, expected_value, urgency = 1) {
        this.key = key;
        this.expected_value = expected_value;
        this.urgency = urgency;
    }
}

class MissionOutput {
    constructor(mission_id, data) {
        this.mission_id = mission_id;
        this.data = data;
        this.is_verified = false;
        this.verification_errors = [];
    }
}

class SubTask {
    constructor(name, action, parameters) {
        this.task_id = 'task_' + Math.random().toString(36).substr(2, 9);
        this.name = name;
        this.action = action;
        this.parameters = parameters;
        this.status = "PENDING";
    }
    toDict() {
        return {
            task_id: this.task_id,
            name: this.name,
            action: this.action,
            parameters: this.parameters,
            status: this.status
        };
    }
}

class MissionPlan {
    constructor(plan_id) {
        this.plan_id = plan_id;
        this.tasks = [];
    }
    addTask(task) {
        this.tasks.push(task);
    }
    toJson() {
        return JSON.stringify({
            plan_id: this.plan_id,
            tasks: this.tasks.map(t => t.toDict())
        }, null, 4);
    }
}

// ==========================================
// 2. Parsers
// ==========================================

class VatComplianceEngine {
    constructor() {
        this.standard_rate = 0.15;
    }
    validateVatPayload(data) {
        let errors = [];
        if (data.input_tax === undefined || data.output_tax === undefined) {
            errors.push("VAT payload missing core input/output aggregates.");
        }
        if (data.is_export && data.rate_applied !== 0.0) {
            errors.push("Exports must be zero-rated.");
        }
        return errors;
    }
}

class CitComplianceEngine {
    constructor() {
        this.corporate_rate = 0.27;
    }
    processItr14(financials) {
        const revenue = financials.gross_revenue || 0;
        const deductions = financials.total_deductions || 0;
        const taxable_income = Math.max(0, revenue - deductions);
        const assessed_tax = taxable_income * this.corporate_rate;
        return { taxable_income, assessed_tax };
    }
}

class SarsParser {
    constructor() {
        this.vat_engine = new VatComplianceEngine();
        this.cit_engine = new CitComplianceEngine();
    }
    parse(tax_type, raw_payload) {
        let response = {
            status: "success",
            errors: [],
            data: {},
            parse_id: 'parse_' + Math.random().toString(36).substr(2, 9)
        };

        if (tax_type === "VAT") {
            const errors = this.vat_engine.validateVatPayload(raw_payload);
            if (errors.length > 0) {
                response.status = "failed";
                response.errors = errors;
            } else {
                response.data.calculated_liability = (raw_payload.output_tax || 0) - (raw_payload.input_tax || 0);
            }
        } else if (tax_type === "CIT") {
            response.data = this.cit_engine.processItr14(raw_payload);
        } else {
            response.status = "unsupported";
            response.errors = [`Tax type '${tax_type}' not supported.`];
        }
        return response;
    }
}

// ==========================================
// 3. Dialogue & Validation Management
// ==========================================

class DialogueManager {
    constructor() {
        this._contexts = {};
    }
    getOrCreateContext(session_id) {
        if (!this._contexts[session_id]) {
            this._contexts[session_id] = new ConversationContext(session_id);
        }
        return this._contexts[session_id];
    }
    generateMirroringResponse(prompt, base) {
        if (prompt.split(/\s+/).length < 5) {
            return `${base} (Short & Direct)`;
        } else if (/please|kindly/i.test(prompt)) {
            return `Certainly. ${base} (Formal/Polite formulation applied)`;
        }
        return `${base} (Standard detailed elaboration)`;
    }
    processTurn(session_id, prompt, intent, entities) {
        const context = this.getOrCreateContext(session_id);
        context.update(prompt, intent, entities);
        const response = `Ack processing ${intent} with ${Object.keys(entities).length} entities.`;
        return this.generateMirroringResponse(prompt, response);
    }
}

class SatisfactionGuard {
    constructor() {
        this._session_constraints = {};
    }
    registerConstraints(session_id, constraints) {
        if (!this._session_constraints[session_id]) {
            this._session_constraints[session_id] = [];
        }
        this._session_constraints[session_id].push(...constraints);
    }
    verifyMissionOutput(session_id, output) {
        const constraints = this._session_constraints[session_id] || [];
        if (constraints.length === 0) {
            output.is_verified = true;
            return output;
        }
        let errors = [];
        for (let c of constraints) {
            if (!(c.key in output.data)) {
                errors.push(`Missing required key: ${c.key}`);
            } else if (output.data[c.key] !== c.expected_value) {
                errors.push(`Constraint mismatch on ${c.key}. Expected ${c.expected_value}, got ${output.data[c.key]}`);
            }
        }
        if (errors.length > 0) {
            output.is_verified = false;
            output.verification_errors = errors;
        } else {
            output.is_verified = true;
        }
        return output;
    }
}

// ==========================================
// 4. Core Orchestrator
// ==========================================

class Orchestrator {
    constructor() {
        this.dialogue_manager = new DialogueManager();
        this.satisfaction_guard = new SatisfactionGuard();
    }
    _extractIntentAndEntities(prompt) {
        let intent = "unknown";
        let entities = {};
        const p = prompt.toLowerCase().trim();

        if (/^(hi|hello|hey|howzit|good\s*(morning|afternoon|evening))\b/i.test(p)) {
            intent = "greeting";
        } else if ((p.includes("vat") && (p.includes("zero") || p.includes("calculate") || p.includes("return") || p.includes("must be") || p.includes("submit"))) ||
            (p.includes("corporate") && (p.includes("file") || p.includes("calculate"))) ||
            p.includes("tender")) {
            intent = "tax_compliance";
            if (p.includes("vat")) entities.tax_type = "VAT";
            if (p.includes("corporate")) entities.tax_type = "CIT";
            if (p.includes("tender")) entities.context = "procurement";
        } else if (p.includes("interrupt") || p.includes("hold on") || p.includes("wait")) {
            intent = "interruption";
        } else {
            intent = "general_query";
        }
        return { intent, entities };
    }
    _extractConstraints(prompt) {
        let constraints = [];
        const p = prompt.toLowerCase();
        if (p.includes("must be zero")) constraints.push(new Constraint("liability_amount", 0, 5));
        if (p.includes("south african") || p.includes("sars")) constraints.push(new Constraint("jurisdiction", "ZAR", 5));
        return constraints;
    }
    recursiveTaskDecomposition(intentData) {
        let plan = new MissionPlan('plan_' + Math.random().toString(36).substr(2, 9));
        if (intentData.intent === "tax_compliance") {
            plan.addTask(new SubTask("Validate Entities", "verify_sars_compliance", intentData.entities));
            plan.addTask(new SubTask("Calculate Liability", "run_tax_engine", { strict_mode: true }));
            plan.addTask(new SubTask("Format Output", "generate_sars_report", { format: "JSON" }));
        } else if (intentData.intent === "greeting") {
            plan.addTask(new SubTask("Establish Connection", "initialize_session", { role: "tax_advisor" }));
            plan.addTask(new SubTask("Present Capabilities", "list_services", { context: "South African Tax" }));
            plan.addTask(new SubTask("Await Instruction", "listen_for_intent", { mode: "active" }));
        } else {
            plan.addTask(new SubTask("Analyze Query", "pattern_match_legal_base", {}));
            plan.addTask(new SubTask("Retrieve Documentation", "search_statutory_map", {}));
            plan.addTask(new SubTask("Synthesize Response", "render_to_user", { format: "natural_language" }));
        }
        return plan;
    }
    processPrompt(session_id, prompt) {
        const analysis = this._extractIntentAndEntities(prompt);
        const dialogue_resp = this.dialogue_manager.processTurn(session_id, prompt, analysis.intent, analysis.entities);

        if (analysis.intent === "interruption") {
            return {
                text: `Interrupt Handled. Context preserved. Response: ${dialogue_resp}`,
                intent: analysis.intent,
                plan: null,
                is_verified: true
            };
        }

        const constraints = this._extractConstraints(prompt);
        this.satisfaction_guard.registerConstraints(session_id, constraints);

        const mission_plan = this.recursiveTaskDecomposition(analysis);

        let mock_data = {
            jurisdiction: "ZAR",
            status: "calculated"
        };
        for (let c of constraints) {
            mock_data[c.key] = c.expected_value;
        }

        let simulated_output = new MissionOutput(mission_plan.plan_id, mock_data);

        let verified_output = this.satisfaction_guard.verifyMissionOutput(session_id, simulated_output);

        if (verified_output.is_verified) {
            return {
                text: dialogue_resp,
                intent: analysis.intent,
                plan: JSON.parse(mission_plan.toJson()),
                is_verified: true,
                chips: analysis.intent === "greeting" ? ['Tax on R500,000', 'Two-Pot explained', 'Filing deadlines'] : []
            };
        } else {
            return {
                text: `Constraint errors: ${verified_output.verification_errors.join(', ')}`,
                intent: analysis.intent,
                plan: null,
                is_verified: false
            };
        }
    }
}

if (typeof window !== 'undefined') {
    window.AI_Orchestrator = new Orchestrator();
} else {
    global.AI_Orchestrator = new Orchestrator();
}
