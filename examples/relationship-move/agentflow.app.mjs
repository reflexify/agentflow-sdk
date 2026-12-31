import { defineApp, merge } from "@reflexify/agentflow-app-builder";
import * as move from "./config/build/move.mjs";

export default defineApp({ sections: merge([move], [
  "number_documents", "ask_to_move", "make_link", "carry_relation", "ask_again", "compare_relations",
]) });
