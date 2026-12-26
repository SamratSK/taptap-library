function a(t,n){const e=document.createElement("a");e.href=URL.createObjectURL(new Blob([t],{type:"application/octet-stream"})),e.download=n,e.click(),setTimeout(()=>URL.revokeObjectURL(e.href),1e4)}const s=`---
name: ttlib
description: Create or edit a TapTap Library (.ttlib) file, a set of texts that the TapTap browser extension offers on matching web pages. Use when someone asks for a TTLIB file or a TapTap library.
---

# Making a TTLIB file

A TapTap Library is a list of texts, each tied to the web pages it belongs on. When the person opens TapTap on a matching page, the text is ready to type.

A \`.ttlib\` file is binary, so it is made in two steps:

1. Write the library as UTF-8 JSON and save it as \`<name>.json\`.
2. Turn it into \`<name>.ttlib\` with the script under "Convert to .ttlib". If you cannot run Python, give the person the \`.json\` file and ask them to open it at https://samratsk.github.io/taptap-library/ and press Download .ttlib.

Never save plain JSON with the \`.ttlib\` extension.

## Example

\`\`\`json
{
  "name": "Support replies",
  "entries": [
    {
      "match": "example\\\\.com/tickets/new([?#/]|$)",
      "label": "Welcome reply",
      "comments": "Change the name before sending.",
      "text": "Hi there,\\n\\nThanks for getting in touch."
    },
    {
      "match": "example\\\\.com/editor/hello([?#/]|$)",
      "label": "Hello world",
      "target": ".monaco-editor",
      "versions": [
        { "label": "Python", "text": "print('hello')\\n" },
        { "label": "JavaScript", "comments": "Runs in Node.", "text": "console.log('hello');\\n" }
      ]
    }
  ]
}
\`\`\`

## Fields

| Field | Where | Meaning |
|---|---|---|
| \`name\` | file | Required. Shown in TapTap. Importing a file with the same name replaces the old one. |
| \`entries\` | file | Required. The list of texts. |
| \`match\` | entry | Required. A regular expression tested against the full page address. |
| \`text\` | entry or version | The exact text to type. Required on an entry, unless it has \`versions\`. |
| \`versions\` | entry | Alternatives for the same page, each with its own \`text\`. Use this or \`text\`, not both. |
| \`label\` | entry or version | A short title. Always give one. |
| \`comments\` | entry or version | Optional note for the reader. It is never typed. |
| \`target\` | file, entry or version | Optional CSS selector of the field to pick, such as \`textarea\` or \`.monaco-editor\`. Leave it out if you have not seen the page. |

## Rules for \`match\`

- Include the site name and the path, so the text loads only where it belongs: \`example\\\\.com/path([?#/]|$)\`.
- The ending \`([?#/]|$)\` stops \`/item-1\` from also matching \`/item-10\`.
- Escape dots and other special characters. In JSON, each backslash is written twice.
- Lookaheads, lookbehinds, backreferences and inline flags are not supported.
- Ask for the real page addresses if you were not given them. Never guess one.

## Limits

5 MB in total, 5000 texts counting each version, 1000 bytes per \`match\`, 300 bytes per name, label or \`target\`.

## Convert to .ttlib

Save this as \`pack.py\` and run \`python pack.py <name>.json\`. It needs only Python 3.

\`\`\`python
import gzip, json, pathlib, struct, sys

source = pathlib.Path(sys.argv[1])
library = json.loads(source.read_text(encoding="utf-8"))
data = json.dumps(library, ensure_ascii=False).encode("utf-8")
assert len(data) <= 5 * 1024 * 1024, "The library is larger than 5 MB"
packed = gzip.compress(data)
seed = packed[-8:-4]
x = (int.from_bytes(seed, "big") ^ 0x7A1C3E95) or 1
body = bytearray()
for byte in packed:
    x ^= (x << 13) & 0xFFFFFFFF
    x ^= x >> 17
    x ^= (x << 5) & 0xFFFFFFFF
    body.append(byte ^ (x & 255))
out = source.with_suffix(".ttlib")
out.write_bytes(b"TTLIB3\\n" + struct.pack(">I", len(data)) + seed + body)
print("Wrote", out)
\`\`\`

## Before you hand it over

1. Parse the file as JSON and check every entry against the table above.
2. Test each \`match\` against its real address, and against a similar address that should not match.
3. Keep line breaks and indentation in \`text\` exactly as intended. Each line break is typed as Enter, which submits some forms, so do not end single-line text with one.
4. Leave out passwords, keys and private details. A \`.ttlib\` file does not open as text, but it is not encrypted: anyone with TapTap can read it.
5. Tell the person what you included and which pages it will load on.
`;export{s as a,a as s};
