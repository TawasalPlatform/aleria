import { Config, ConfigAction } from "@/types/common";


const reducer = (state: Config[], action: ConfigAction): Config[] => {
    switch (action.type) {

        case 'ADD_CONFIG':
            const existingIndex = state.findIndex(config => config.id === action.payload.id);

            if (existingIndex !== -1) {
                // If duplicate name, update the existing config
                const updatedConfigs = [...state];
                updatedConfigs[existingIndex] = action.payload;
                return updatedConfigs;
            }

            return [...state, action.payload];
        case 'DELETE_CONFIG':
            return state.filter(config => config.id !== action.payload);
        case 'INIT':
            return action.payload;
        default:
            return state;
    }
};

export default reducer;
