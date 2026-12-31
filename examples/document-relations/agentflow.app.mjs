import { defineApp, merge } from "@reflexify/agentflow-app-builder";
import * as documents from "./config/build/documents.mjs";
import * as validity from "./config/build/validity.mjs";

export default defineApp({
  sections: merge([documents, validity], [
    "file_document", "record_citations", "review_relation", "ask_about_document", "validity_on_change", "validity_all",
  ]),
});
