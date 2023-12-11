import { Config } from "@/types/common";

type Action = { type: 'ADD_CONFIG'; payload: Config };

const reducer = (state: Config[], action: Action): Config[] => {
    switch (action.type) {
        case 'ADD_CONFIG':
            return [...state, action.payload];
        default:
            return state;
    }
};

export default reducer;
