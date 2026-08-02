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

const placeholderItems = [ "item1", "item2", "item3" ];
const placeholderLists = [ "2026-08-01", "2026-08-02", "2026-08-03" ];

const renderer = await createCliRenderer({ exitOnCtrlC: true });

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

placeholderItems.forEach(element => {
  rightPanel.add(Text({ content: "[ ] " + element }))
});

placeholderLists.forEach(element => {
  leftPanel.add(Text({ content: element }))
});

bottomActionBar.add(Text({ content: "tab switch panels", attributes: TextAttributes.DIM }));

container.add(leftPanel);
container.add(rightPanel);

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
