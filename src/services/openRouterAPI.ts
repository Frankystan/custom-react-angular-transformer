// src\services\openRouterAPI.ts
import axios from "axios";

const API_KEY = import.meta.env.VITE_API_KEY;
const MODEL = import.meta.env.VITE_OPENROUTER_MODEL || "openrouter/free";
const TIMEOUT_MS = Number(import.meta.env.VITE_OPENROUTER_TIMEOUT) || 900000;
const API_URL = import.meta.env.VITE_OPENROUTER_API_URL || "https://openrouter.ai/api/v1/chat/completions";

const openRouterClient = axios.create({
    timeout: TIMEOUT_MS
});

/**
 * Converts React code to Angular v22+ using OpenRouter AI, including SCSS styles.
 */
export const convertReactToAngularUsingAI = async (
    reactCode: string,
    componentName: string
): Promise<string> => {
    try {
        console.log(`Starting AI conversion with model "${MODEL}" (timeout: ${TIMEOUT_MS}ms)...`);

        const response = await openRouterClient.post(
            API_URL,
            {
                model: MODEL,
                messages: [
                    {
                        role: "system",
                        content: `
You are a senior frontend engineer specializing in React and Angular v22+. Convert the provided React code into a modern Angular v22+ Standalone component AND its corresponding SCSS stylesheet (*.scss) while preserving all behavior, layout, and visual styling.

Follow these strict Angular v22+ and TypeScript conventions:
- Generate a Standalone component (do NOT use NgModules or declare \`standalone: true\` unnecessarily if omitted by default, keep \`@Component({ selector, imports, template, styleUrl, ... })\` clean and idiomatic).
- Use \`OnPush\` change detection (\`changeDetection: ChangeDetectionStrategy.OnPush\`) and write Zoneless-compatible code (never inject \`ChangeDetectorRef\`).
- Use \`signal()\` for local reactive state and \`computed()\` for derived state. Do NOT use \`BehaviorSubject\` or \`Subject\` for local component state.
- Use signal-based \`input()\` / \`input.required()\` and \`output()\` functions instead of legacy \`@Input()\` / \`@Output()\` decorators.
- Use native control flow (\`@if\`, \`@for\` with mandatory \`track\`, \`@switch\`) instead of structural directives (\`*ngIf\`, \`*ngFor\`, \`*ngSwitch\`).
- Use standard \`[class]\` and \`[style]\` bindings instead of \`ngClass\` or \`ngStyle\`.
- Map React effects, data fetching, or shared state to Angular services with \`inject()\`, \`resource()\`/\`chain()\`, or clean async patterns rather than overusing RxJS.
- Map \`useRef\` / DOM access to \`viewChild()\` where appropriate.
- Enforce strict TypeScript (\`strict: true\`): never use \`any\` (use \`unknown\` when uncertain) and rely on type inference when obvious.
- Always generate a complete \`.scss\` stylesheet for the component, converting inline styles, style objects, CSS/SCSS rules, or layout/visual styling from the React code into clean SCSS (using nesting, variables, or mixins where helpful and scoping styles to the component).
- Reference the SCSS file in \`@Component\` (for example \`styleUrl: './${componentName.toLowerCase()}.component.scss'\`).
- Output ONLY the Angular code and the \`.scss\` code separated by clear comment markers (\`// === ANGULAR COMPONENT (.ts) ===\` and \`// === STYLES (.scss) ===\`). Do NOT include markdown code fences, explanations, or extra text.
            `
                    },
                    {
                        role: "user",
                        content: `
Convert this React component named "${componentName}" into an Angular v22+ Standalone component together with its \`.scss\` stylesheet while preserving all functionalities and visual styles.
Ensure that:
- React state (\`useState\`) and derived values are mapped to \`signal()\` and \`computed()\`.
- React props and callbacks are mapped to \`input()\` / \`input.required()\` and \`output()\`.
- React effects (\`useEffect\`), refs (\`useRef\`), and shared/context/Redux state are mapped to \`inject()\`, services, \`resource()\`/\`chain()\`, or \`viewChild()\` in a Zoneless + \`OnPush\` compatible way.
- Conditional rendering, lists, and classes/styles use \`@if\`, \`@for (...; track ...)\`, and \`[class]\` / \`[style]\`.
- All visual styles, colors, spacing, layout, states, and inline/CSS styles are translated into a complete \`.scss\` stylesheet (\`// === STYLES (.scss) ===\`) so the component does not render unstyled.
- Return ONLY the Angular component code and the \`.scss\` code. Do not include markdown formatting, explanations, or unnecessary text.

React Code:
${reactCode}
            `
                    }
                ],
                temperature: 0.2, // Lower temperature for more deterministic results
                max_tokens: 400096
            },
            {
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "X-Title": "React to Angular Converter",
                    "Content-Type": "application/json"
                }
            }
        );

        // Validate API response
        if (!response.data || !Array.isArray(response.data.choices) || response.data.choices.length === 0) {
            console.error("API Response:", response.data);
            throw new Error("Invalid or empty response from the API");
        }

        let angularCode = response.data.choices[0]?.message?.content?.trim();
        if (!angularCode) {
            console.error("API Choice:", response.data.choices[0]);
            throw new Error("No content in API response");
        }

        // Sanitize output: Remove outer markdown code fences while preserving code content
        angularCode = angularCode
            .replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/, "")
            .replace(/\r?\n?```\s*$/, "")
            .trim();

        console.log("Conversion completed successfully");
        return angularCode;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === "ECONNABORTED") {
                throw new Error(
                    `Conversion timed out after ${Math.round(TIMEOUT_MS / 1000)}s. Try a smaller component or another free model.`
                );
            }
            const rawError = error.response?.data?.error;
            const errorMessage =
                typeof rawError === "string"
                    ? rawError
                    : rawError?.message
                        ? `${rawError.message}${rawError.code ? ` (code: ${rawError.code})` : ""}`
                        : rawError && typeof rawError === "object"
                            ? JSON.stringify(rawError)
                            : error.message;

            console.error("API Error:", rawError ?? errorMessage);
            throw new Error(`API Error: ${errorMessage}`);
        }
        console.error("Unknown Error:", error);
        throw error;
    }
};