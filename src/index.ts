import {
  ASCIIFont,
  BoxRenderable,
  createCliRenderer,
  InputRenderable,
  InputRenderableEvents,
  Text,
  TextAttributes,
} from "@opentui/core";
import { AppState } from "./state";

const appState = new AppState();
appState.seed();
appState.loadTodoLists();
appState.loadTodoItems();

const renderer = await createCliRenderer({ exitOnCtrlC: true, useMouse: true });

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
  height: 1,
  flexDirection: "row",
  alignItems: "center",
});

const popupOverlay = new BoxRenderable(renderer, {
  id: "popup-overlay",
  width: "100%",
  height: "100%",
  position: "absolute",
  top: 0,
  left: 0,
  justifyContent: "center",
  alignItems: "center",
  visible: false,
  zIndex: 10,
});

const popup = new BoxRenderable(renderer, {
  width: 50,
  height: 7,
  borderStyle: "single",
  title: "new item",
  flexDirection: "column",
  padding: 1,
  gap: 1,
  backgroundColor: "black",
});

const itemInput = new InputRenderable(renderer, {
  width: "100%",
  placeholder: "Enter item name",
  backgroundColor: "white",
  textColor: "black",
  focusedBackgroundColor: "white",
  focusedTextColor: "black",
});

itemInput.on(InputRenderableEvents.ENTER, (value) => {
  const name = value.trim();
  if (name) {
    appState.addItem(name);
    render();
  }
  closePopup();
});

popup.add(Text({ content: "Name:" }));
popup.add(itemInput);
popupOverlay.add(popup);

function render() {
  appState.loadTodoLists();
  appState.loadTodoItems();

  clearPanel(leftPanel);
  clearPanel(rightPanel);

  appState.lists.forEach((list) => {
    leftPanel.add(Text({ content: list.name }));
  });

  appState.items.forEach((item) => {
    rightPanel.add(Text({ content: "[ ] " + item.text }));
  });

  renderer.requestRender();
}

function clearPanel(panel: BoxRenderable) {
  for (const child of [...panel.getChildren()]) {
    panel.remove(child);
  }
}

function openPopup() {
  popupOverlay.visible = true;
  itemInput.value = "";
  renderer.requestRender();
  setTimeout(() => {
    itemInput.focus();
    renderer.requestRender();
  }, 0);
}

function closePopup() {
  popupOverlay.visible = false;
  itemInput.blur();
  renderer.requestRender();
}

bottomActionBar.add(Text({ content: "a" }));
bottomActionBar.add(Text({ content: " add new item", attributes: TextAttributes.DIM }));

bottomActionBar.onMouseDown = (event) => {
  openPopup();
  event.preventDefault();
};

container.add(leftPanel);
container.add(rightPanel);

header.add(ASCIIFont({ font: "block", text: "IMP" }));
layoutContainer.add(header);
layoutContainer.add(container);
layoutContainer.add(bottomActionBar);

renderer.root.add(layoutContainer);
renderer.root.add(popupOverlay);

renderer.keyInput.on("keypress", (key) => {
  if (popupOverlay.visible) {
    if (key.name === "escape" || key.name === "ctrl+c") {
      closePopup();
      key.preventDefault();
    }
    return;
  }

  if (key.name === "a" && !key.ctrl && !key.meta && !key.shift) {
    openPopup();
    key.preventDefault();
  }
});

render();
