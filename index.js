import "dotenv/config";
import Groq from "groq-sdk";
import readline from "readline";
import fs from "fs";

// ============================================
// 1. SETUP
// ============================================

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const TODOS_FILE = "./todos.json";

// Load or create the todos file
function loadTodos() {
    try {
        return JSON.parse(fs.readFileSync(TODOS_FILE, "utf-8"));
    } catch {
        return [];
    }
}

function saveTodos(todos) {
    fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2));
}

// ============================================
// 2. TOOLS — These do the REAL work
// ============================================

const tools = {
    addTodo: ({ task }) => {
        const todos = loadTodos();
        todos.push({ task, done: false, createdAt: new Date().toISOString() });
        saveTodos(todos);
        return `Added: "${task}" (Total: ${todos.length} tasks)`;
    },

    listTodos: () => {
        const todos = loadTodos();
        if (todos.length === 0) return "Your todo list is empty!";
        return todos
            .map((t, i) => `${i + 1}. [${t.done ? "✅" : "  "}] ${t.task}`)
            .join("\n");
    },

    markDone: ({ index }) => {
        const todos = loadTodos();
        const i = parseInt(index) - 1; // User says "1", we use index 0
        if (i < 0 || i >= todos.length) return `Error: No task at position ${index}`;
        todos[i].done = true;
        saveTodos(todos);
        return `Marked as done: "${todos[i].task}" ✅`;
    },

    deleteTodo: ({ index }) => {
        const todos = loadTodos();
        const i = parseInt(index) - 1;
        if (i < 0 || i >= todos.length) return `Error: No task at position ${index}`;
        const removed = todos.splice(i, 1)[0];
        saveTodos(todos);
        return `Deleted: "${removed.task}" (${todos.length} tasks remaining)`;
    },
};

// ============================================
// 3. SYSTEM PROMPT — Teaches the LLM to be an agent
// ============================================

const SYSTEM_PROMPT = `You are a Todo List AI Agent. You help users manage their tasks.

You have access to these tools:

1. addTodo({ task: string }) — Adds a new task to the list
2. listTodos() — Shows all current tasks
3. markDone({ index: number }) — Marks a task as done (index starts from 1)
4. deleteTodo({ index: number }) — Deletes a task (index starts from 1)

You MUST respond in one of these two JSON formats, nothing else:

When you need to use a tool:
{ "type": "action", "tool": "toolName", "args": { "key": "value" } }

When you have the final answer for the user:
{ "type": "output", "content": "your message to the user" }

RULES:
- Always respond with valid JSON only. No extra text before or after.
- If the user asks to see their tasks, call listTodos first, then give a friendly output.
- If the user wants to mark a task done but you don't know the index, call listTodos first.
- Think step by step. You can call multiple tools one after another.
`;

// ============================================
// 4. AGENT LOOP — The brain of the agent
// ============================================

async function agentLoop(userMessage) {
    // Conversation history for this turn
    const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
    ];

    // Loop: let the LLM keep calling tools until it gives a final output
    for (let step = 0; step < 10; step++) {
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: messages,
            temperature: 0,
            response_format: { type: "json_object" },
        });

        const raw = response.choices[0].message.content;
        let parsed;

        try {
            parsed = JSON.parse(raw);
        } catch {
            console.log("\n🤖 Agent:", raw);
            return;
        }

        // Add the LLM's response to history
        messages.push({ role: "assistant", content: raw });

        // CASE 1: LLM wants to call a tool
        if (parsed.type === "action") {
            const toolName = parsed.tool;
            const toolArgs = parsed.args || {};

            console.log(`\n⚡ Action: ${toolName}(${JSON.stringify(toolArgs)})`);

            // Execute the tool
            const toolFn = tools[toolName];
            if (!toolFn) {
                const errMsg = `Tool "${toolName}" not found.`;
                console.log(`❌ ${errMsg}`);
                messages.push({ role: "user", content: `OBSERVATION: ${errMsg}` });
                continue;
            }

            const result = toolFn(toolArgs);
            console.log(`👁 Observation: ${result}`);

            // Feed the result back to the LLM
            messages.push({ role: "user", content: `OBSERVATION: ${result}` });
            continue;
        }

        // CASE 2: LLM has the final answer
        if (parsed.type === "output") {
            console.log(`\n🤖 Agent: ${parsed.content}`);
            return;
        }
    }

    console.log("\n⚠️ Agent hit the step limit. Try a simpler request.");
}

// ============================================
// 5. TERMINAL INPUT LOOP — Talk to the agent
// ============================================

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

console.log("╔══════════════════════════════════════╗");
console.log("║     📝 Todo AI Agent                 ║");
console.log("║     Type your tasks in plain English ║");
console.log("║     Type 'exit' to quit              ║");
console.log("╚══════════════════════════════════════╝");
console.log("");

function prompt() {
    rl.question("You > ", async (input) => {
        const trimmed = input.trim();

        if (!trimmed) {
            prompt();
            return;
        }

        if (trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
            console.log("\n👋 Goodbye!");
            rl.close();
            return;
        }

        try {
            await agentLoop(trimmed);
        } catch (error) {
            console.error("\n❌ Error:", error.message);
        }

        console.log(""); // blank line for readability
        prompt();
    });
}

prompt();