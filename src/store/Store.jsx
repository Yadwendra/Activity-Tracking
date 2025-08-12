import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { orgApi } from "./Api";



export const store = configureStore({
    reducer:{
        [orgApi.reducerPath]:orgApi.reducer
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(orgApi.middleware),
    
})

setupListeners(store.dispatch)