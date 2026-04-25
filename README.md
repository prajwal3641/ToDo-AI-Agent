# 📝 Todo AI Agent

A simple AI agent that manages your todo list using plain English. Built with Node.js and Groq.

You type "add buy groceries" — the agent figures out what to do and does it. No commands to memorize. Just talk to it.

## What is this?

This is not a chatbot. It's an **AI agent**.

A chatbot just replies with text. An agent actually **does things** — it reads files, writes files, and makes decisions on its own.

This agent uses an **agentic loop**:

```
You say something → LLM thinks → Picks a tool → Runs it → Checks result → Repeats until done
```

## What it can do

| Command (just type naturally) | What happens |
|:------------------------------|:-------------|
| "Add buy groceries" | Saves the task to `todos.json` |
| "Show my tasks" | Reads and displays all tasks |
| "Mark task 1 as done" | Updates the task status |
| "Delete task 2" | Removes the task |
| "Show tasks and mark first one done" | Chains multiple actions automatically |

## Demo

```
╔══════════════════════════════════════╗
║     📝 Todo AI Agent                 ║
║     Type your tasks in plain English ║
║     Type 'exit' to quit              ║
╚══════════════════════════════════════╝

You > add buy groceries

⚡ Action: addTodo({"task":"buy groceries"})
👁 Observation: Added: "buy groceries" (Total: 1 tasks)

🤖 Agent: Added "buy groceries" to your todo list! ✅

You > show my tasks

⚡ Action: listTodos()
👁 Observation: 1. [  ] buy groceries

🤖 Agent: Here's your list:
1. [ ] buy groceries

You > mark task 1 as done

⚡ Action: markDone({"index":1})
👁 Observation: Marked as done: "buy groceries" ✅

🤖 Agent: Done! Task 1 is now complete. ✅
```

## How to set up

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A free [Groq](https://console.groq.com) account

### Step 1: Clone the project

```bash
git clone https://github.com/your-username/todo-ai-agent.git
cd todo-ai-agent
```

### Step 2: Install dependencies

```bash
npm install
```

This installs:
- `groq-sdk` — talks to the Groq LLM API
- `dotenv` — loads your API key from the `.env` file

### Step 3: Get your Groq API key (free)

1. Go to [console.groq.com/keys](https://console.groq.com/keys)
2. Sign up or log in
3. Click **"Create API Key"**
4. Copy the key

### Step 4: Create your `.env` file

Create a file called `.env` in the project root:

```
GROQ_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with the key you copied.

### Step 5: Run the agent

```bash
npm start
```

That's it. Start typing your tasks.

Type `exit` to quit.

## Project structure

```
todo-ai-agent/
├── index.js        → All the agent code (tools, prompt, loop)
├── todos.json      → Your tasks are saved here
├── .env            → Your API key (not committed to git)
├── package.json    → Project config and dependencies
└── README.md       → You're reading this
```

Everything is in **one file** (`index.js`). Simple and easy to read.

## How it works

The agent has 3 parts:

### 1. Tools (the hands)
Functions that do real work — add tasks, list tasks, mark done, delete. These read and write to `todos.json` on your disk.

### 2. System Prompt (the instructions)
A prompt that tells the LLM: "You are a todo agent. Here are your tools. Always respond in JSON format." This is what turns a regular LLM into an agent.

### 3. Agent Loop (the brain)
A loop that:
1. Sends your message to the LLM
2. LLM responds with either `"action"` (call a tool) or `"output"` (final answer)
3. If action → run the tool → feed result back → loop again
4. If output → print the answer → done

```
User: "Add buy milk"
  → LLM: { action: "addTodo", args: { task: "buy milk" } }
  → Tool runs → saves to file
  → LLM: { output: "Added buy milk to your list!" }
  → Printed to terminal
```

## Tech stack

| Tech | Why |
|:-----|:----|
| **Node.js** | Runtime |
| **Groq SDK** | Fast, free LLM API (uses Llama 3.3 70B) |
| **dotenv** | Loads API key from `.env` |
| **readline** | Built-in Node module for terminal input |
| **fs** | Built-in Node module for reading/writing files |

No frameworks. No LangChain. Just plain JavaScript.

## License

MIT

---

Built by [Prajwal](https://github.com/prajwal3641) 🚀
