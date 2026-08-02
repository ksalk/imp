import {
  ASCIIFont,
  Box,
  BoxRenderable,
  createCliRenderer,
  Input,
  Text,
  TextAttributes,
  white,
} from "@opentui/core";

const renderer = await createCliRenderer({ exitOnCtrlC: true });

const container = new BoxRenderable(renderer, {
  id: "container",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
  height: "100%"
})

const leftPanel = new BoxRenderable(renderer, {
  id: "left",
  width: 30,
  borderStyle: "single",
  height: "100%",
  title: "lists"
})

const rightPanel = new BoxRenderable(renderer, {
  id: "right",
  flexGrow: 1,
  borderStyle: "single",
  height: "100%",
  title: "items"
})

container.add(leftPanel);
container.add(rightPanel);
renderer.root.add(container);

// renderer.root.add(
//   Box(
//     { alignItems: "center", justifyContent: "center", flexGrow: 1, borderStyle: "single", title: "todo items" },
//     Box(
//       { justifyContent: "center", alignItems: "flex-end", borderStyle: "single" },
//       ASCIIFont({ font: "tiny", text: "OpenTUI" }),
//       Text({ content: "What will you build?", attributes: TextAttributes.DIM }),
//       Input({ width: "100%", backgroundColor: "white",  })
//     ),
//   ),
// );
