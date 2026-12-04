import { defineApp, merge } from "@reflexify/agentflow-app-builder";
import * as answer from "./config/build/answer.mjs";

export default defineApp({
  sections: merge([answer], ["answer"]),
  entityOrder: ["conversation", "message"],
});
