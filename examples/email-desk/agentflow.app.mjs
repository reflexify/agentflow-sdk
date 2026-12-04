import { defineApp, merge } from "@reflexify/agentflow-app-builder";
import * as desk from "./config/build/desk.mjs";

export default defineApp({
  sections: merge([desk], ["answer"]),
  entityOrder: ["request"],
});
