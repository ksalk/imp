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
import { AppState } from "./state";

const appState = new AppState();
appState.loadTodoLists();
appState.loadTodoItems();

const renderer = await createCliRenderer({ exitOnCtrlC: true });

const header = new BoxRenderable(renderer, {
  id: "header",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  width: "100%",
  height: 6
})

const layoutContainer = new BoxRenderable(renderer, {
  id: "layout-container",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
  height: "100%"
})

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
  title: "lists",
  paddingLeft: 1
})

const rightPanel = new BoxRenderable(renderer, {
  id: "right",
  flexGrow: 1,
  borderStyle: "single",
  height: "100%",
  title: "items",
  paddingLeft: 1
})

const bottomActionBar = new BoxRenderable(renderer, {
  width: "100%",
  height: 1
});

appState.items.forEach(element => {
  rightPanel.add(Text({ content: "[ ] " + element.text }))
});

appState.lists.forEach(element => {
  leftPanel.add(Text({ content: element.name }))
});

bottomActionBar.add(Text({ content: "tab switch panels", attributes: TextAttributes.DIM }));

container.add(leftPanel);
container.add(rightPanel);

header.add(ASCIIFont({ font: "block", text: "IMP" }));
layoutContainer.add(header);
layoutContainer.add(container);
layoutContainer.add(bottomActionBar);

renderer.root.add(layoutContainer);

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
