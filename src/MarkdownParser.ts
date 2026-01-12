const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;

let currentContainer: HTMLElement | null = null;

// ---------------------
// STATE
// ---------------------
let state: "normal" | "inline" | "block" = "normal";
let backtickCount = 0;
let currentInline: HTMLElement | null = null;
let currentBlock: HTMLElement | null = null;



function runStream() {
    currentContainer = document.getElementById('markdownContainer')!;

    const tokens: string[] = [];
    let remainingMarkdown = blogpostMarkdown;

    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}


// ---------------------
// STREAMING PARSER
// ---------------------
function addToken(token: string) {
    if (!currentContainer) return;

    for (let char of token) {
        if (char === "`") {
            backtickCount++;
            continue;
        }

        if (backtickCount > 0) {
            handleBackticks(backtickCount);
            backtickCount = 0;
        }

        addChar(char);
    }
}


// ---------------------
// HELPERS
// ---------------------
function handleBackticks(count: number) {
    // Inline code `
    if (count === 1) {
        if (state === "normal") {
            state = "inline";
            currentInline = document.createElement("code");
            currentInline.style.background = "#eee";
            currentInline.style.padding = "2px 4px";
            currentInline.style.borderRadius = "4px";
            currentContainer!.appendChild(currentInline);
        } else if (state === "inline") {
            state = "normal";
            currentInline = null;
        }
    }

    // Code block ```
    if (count === 3) {
        if (state === "normal") {
            state = "block";
            currentBlock = document.createElement("pre");
            currentBlock.style.background = "#1e1e1e";
            currentBlock.style.color = "white";
            currentBlock.style.padding = "12px";
            currentBlock.style.borderRadius = "6px";
            currentBlock.style.margin = "10px 0";
            currentContainer!.appendChild(currentBlock);
        } else if (state === "block") {
            state = "normal";
            currentBlock = null;
        }
    }
}

function addChar(char: string) {
    if (!currentContainer) return;

    if (state === "normal") {
        currentContainer.append(char);
    }

    if (state === "inline" && currentInline) {
        currentInline.textContent += char;
    }

    if (state === "block" && currentBlock) {
        currentBlock.textContent += char;
    }
}
