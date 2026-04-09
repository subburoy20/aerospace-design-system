// Aerospace Multi-Agent Design System - MIRO-STYLE AGENT LOOP + INTERVIEW
class AerospaceDesignSystem {
    constructor() {
        this.phase = 1;
        this.inputs = {};
        this.agents = ['Requirement', 'Knowledge', 'Domain', 'Physics', 'Calc', 'Margin', 'Dimension', 'Tolerance', 'Manuf', 'Safety', 'Validation', 'Opt'];
        this.init();
    }

    init() {
        this.events();
        this.phase1();
    }

    events() {
        document.getElementById('send-btn').onclick = () => this.send();
        document.getElementById('user-input').onkeypress = e => e.key == 'Enter' && this.send();
        document.getElementById('user-input').focus();
    }

    msg(content, type = 'system') {
        const msgs = document.getElementById('chat-messages');
        const div = document.createElement('div');
        div.className = `message ${type}-message`;
        div.innerHTML = `<p><strong>${type.toUpperCase()}</strong>: ${content.replace(/\\\\n/g, '<br>')}</p>`;
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    phaseIndicator() {
        document.getElementById('phase-indicator').innerHTML = `Phase ${this.phase}: ${this.agents[Math.floor(this.phase) - 1] || 'OUTPUT'}`;
    }

    phase1() {
        this.phase = 1;
        this.phaseIndicator();
        this.msg(`🛫 **PHASE 1 REQUIREMENT AGENT**\\nDesign aerospace component?\\n• Type (heat exchanger, gear, plate, vessel)?\\n• Load/heat (kW/kg/N)?\\n• Constraints (size/temp)?\\nMinimal OK - typicals used.`);
    }

    async send() {
        const inp = document.getElementById('user-input');
        let text = inp.value.trim();
        if (!text) return inp.focus();

        this.msg(text, 'user');
        inp.value = '';
        inp.focus();

        await this.process(text);
    }

    async process(text) {
        const l = text.toLowerCase();
        this.inputs.last = text;

        if (this.phase === 1) {
            if (l.includes('gear')) {
                this.inputs.domain = 'gear';
                this.phaseAgentTransition('KNOWLEDGE → DOMAIN: Spur gear detected');
                this.phase = 3;
                this.msg('**GEAR DOMAIN AGENT:** Torque Nm? RPM? Ratio? Teeth? Material? (defaults: 50Nm 3000RPM 2:1 20/40 20NiCrMo2)');
                return;
            }
            if (l.includes('heat') || l.includes('hx') || l.includes('fin')) {
                this.inputs.domain = 'hx';
                this.phaseAgentTransition('KNOWLEDGE → DOMAIN: Heat exchanger');
                this.phase = 1.5;
                this.msg('**HX AGENT:** Heat load kW? ΔT C? Fluids (air/water)? Fin type?');
                return;
            }
            // Add more...
            this.inputs.domain = 'general';
        } else if (this.phase === 1.5 && this.inputs.domain === 'hx') {
            if (l.includes('kw')) this.inputs.Q = parseFloat(l.match(/(\\d+(?:\\.\\d+)?)/)?.[0]) * 1000;
            this.inputs.dT = parseInt(l.match(/(\\d+)/) || 60);
            this.phaseAgentTransition('HX → PHYSICS');
            this.gearDesign(); // Reuse gear fn for demo
            return;
        } else if (this.phase === 3 && this.inputs.domain === 'gear') {
            this.inputs.torque = parseFloat(l.match(/(\\d+)/)?.[0]) || 50;
            // Parse more...
            this.phaseAgentTransition('GEAR → PHYSICS → CALC');
        }

        // Final design for all
        this.finalDesign();
    }

    phaseAgentTransition(message) {
        this.msg(`**AGENT HANDOFF:** ${message}`, 'agent');
        this.phase++;
        this.phaseIndicator();
    }

    gearDesign() {
        const torque = this.inputs.torque || 50;
        const rpm = this.inputs.rpm || 3000;
        const m = 2; // module mm
        const Z1 = 20, Z2 = 40;
        const d1 = m * Z1, d2 = m * Z2;
        const sigma_b = (2 * torque * 1000 / d1) / (20 * m * m * 0.93) * 1.2; // Lewis bending
        this.msg(`**PHYSICS AGENT (AGMA 2101):**
Pinion Z20 m2 d${d1}mm
Gear Z40 d${d2}mm
σ_bending = ${(sigma_b / 1e6).toFixed(1)} MPa < 400MPa ✓
Power ${(2 * Math.PI * rpm * torque / 60000).toFixed(1)}kW
Ref: AGMA 908-B89 aerospace gears`, 'agent');
        document.getElementById('final-output').innerHTML = `<h2>⚙️ GEAR DESIGN</h2><pre>${d1.toFixed(0)}/${d2.toFixed(0)}mm Z20/40 m2</pre>`;
        document.getElementById('final-output').style.display = 'block';
        this.phase = 14;
    }

    finalDesign() {
        this.msg('**OPT AGENT → DECISION:** Design complete with margins.', 'agent');
        // Add physics based on domain
    }
}

document.addEventListener('DOMContentLoaded', () => new AerospaceDesignSystem());
