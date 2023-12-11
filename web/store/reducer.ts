import { Config, ConfigAction } from "@/types/common";


const reducer = (state: Config[], action: ConfigAction): Config[] => {
    switch (action.type) {
        case 'ADD_CONFIG':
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
