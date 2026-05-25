import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { darkMode: localStorage.getItem('stylecart-dark') === 'true', cartOpen: false, searchOpen: false, chatOpen: false, sidebarOpen: false },
  reducers: {
    toggleDarkMode: (state) => { state.darkMode = !state.darkMode; localStorage.setItem('stylecart-dark', state.darkMode); if (state.darkMode) { document.documentElement.classList.add('dark'); } else { document.documentElement.classList.remove('dark'); } },
    setDarkMode: (state, action) => { state.darkMode = action.payload; localStorage.setItem('stylecart-dark', action.payload); },
    toggleCart: (state) => { state.cartOpen = !state.cartOpen; },
    setCartOpen: (state, action) => { state.cartOpen = action.payload; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
    setSearchOpen: (state, action) => { state.searchOpen = action.payload; },
    toggleChat: (state) => { state.chatOpen = !state.chatOpen; },
    setChatOpen: (state, action) => { state.chatOpen = action.payload; },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
  },
});

export const { toggleDarkMode, setDarkMode, toggleCart, setCartOpen, toggleSearch, setSearchOpen, toggleChat, setChatOpen, toggleSidebar } = uiSlice.actions;
export default uiSlice.reducer;
