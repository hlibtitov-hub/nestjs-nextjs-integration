import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface EditorState {
  language: "javascript" | "python";
  fontSize: number;
}

const initialState: EditorState = { language: "javascript", fontSize: 14 };

const editorSlice = createSlice({
  name: "editor",
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<"javascript" | "python">) {
      state.language = action.payload;
    },
    setFontSize(state, action: PayloadAction<number>) {
      state.fontSize = action.payload;
    },
  },
});

export const { setLanguage, setFontSize } = editorSlice.actions;
export default editorSlice.reducer;
