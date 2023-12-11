import { configSchema } from "@/app/create/page"
import { z } from "zod"

export type Config = z.infer<typeof configSchema>

export type ConfigAction =
    | { type: 'ADD_CONFIG'; payload: Config }
    | { type: 'DELETE_CONFIG'; payload: string }
    | { type: 'INIT'; payload: Config[] }