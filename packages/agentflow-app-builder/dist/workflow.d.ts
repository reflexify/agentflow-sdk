import { type ObjectEntry } from "./core.js";
import { type Grant } from "./entity.js";
import { type Connections, type EntitySource } from "./invariants.js";
import { type MessageChoice } from "./message-choices.js";
export { RUN_OUTCOME_PLATFORM, RUN_OUTCOMES, type RunOutcome } from "./run-outcome.js";
export { CONVERSATION_CHANNEL_PLATFORM } from "./conversation.js";
export { messageActions, type MessageActionsOptions, type Text } from "./message-actions.js";
export type { MessageChoice } from "./message-choices.js";
export { APP_ACTOR_TESTS_PLATFORM, APP_PERMISSIONS_PLATFORM, appPermission, holdsPermission, permissionCandidate } from "./app-permissions.js";
export interface WorkflowSource {
    key: string;
    name: string;
    description: string;
    run_as: any;
    start_access: any;
    input_schema?: unknown;
    output_schema?: unknown;
    tool_enabled?: boolean;
    graph: any;
}
export interface TriggerSource {
    workflow: string;
    kind: string;
    enabled?: boolean;
    config: Record<string, unknown>;
}
export interface ActionSource {
    entity: string;
    action: Record<string, any>;
}
export declare const INITIATOR: {
    policy: string;
};
export declare const NOBODY: {
    mode: string;
    group_ids: never[];
};
export declare const servicePrincipal: (paramKey: string) => {
    policy: string;
    service_principal_id: string;
};
export declare const restricted: (...groupParams: string[]) => {
    mode: string;
    group_ids: string[];
};
export declare const restrictedTo: ({ groups, permissions }: {
    groups?: string[];
    permissions?: string[];
}) => {
    mode: string;
    group_ids: string[];
    permission_ids?: string[] | undefined;
};
export declare const ref: (value: string) => {
    kind: string;
    value: string;
};
export declare const tpl: (value: string) => {
    kind: string;
    value: string;
};
export declare const lit: (v: unknown) => {
    kind: string;
    value: string;
    valueJson: string;
} | {
    kind: string;
    value: string;
    valueJson?: undefined;
} | {
    value?: undefined;
    kind: string;
    valueJson: unknown;
};
export declare const bind: (field: string, b: object, options?: {
    copy?: boolean;
}) => {
    field: string;
    copy?: boolean | undefined;
};
export declare const NOW: {
    kind: string;
    value: string;
};
export declare function node(id: string, name: string, nodeType: string, params?: Record<string, unknown>, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function start({ subject, params }?: {
    subject?: string;
    params?: boolean;
}): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function end(id: string, name: string, outcome?: string, outputs?: unknown): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const getById: (id: string, name: string, entity: string, idPath: string) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const getByKey: (id: string, name: string, entity: string, matchKey: string, body: unknown) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function installedKey(packageId: string, key: string): string;
export declare function search(id: string, name: string, entity: string, filters: unknown, { sort, dir, limit, fields, q, mode }?: {
    sort?: unknown;
    dir?: unknown;
    limit?: number;
    fields?: string[];
    q?: unknown;
    mode?: "keyword" | "semantic" | "hybrid";
}): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const flt: (field: string, op: string, value: unknown) => {
    field: string;
    op: string;
    value: unknown;
};
export type DestinationUnit = {
    from: "creator";
} | {
    from: "trigger";
} | {
    from: "unit";
    unit: string;
};
export interface DestinationOptions {
    destinationUnit?: DestinationUnit;
}
export interface RecordWriteOptions extends DestinationOptions {
    channelThread?: string;
}
export declare function create(id: string, name: string, entity: string, body: unknown, options?: RecordWriteOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function update(id: string, name: string, entity: string, idPath: string, body: unknown, { expect, check, channelThread }?: {
    expect?: unknown;
    check?: unknown;
    channelThread?: string;
}): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const updateMany: (id: string, name: string, entity: string, filters: unknown, body: unknown, { q }?: {
    q?: unknown;
}) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const CODE_SOURCE_MAX_BYTES: number;
export interface CreateManyOptions extends DestinationOptions {
    itemAlias?: string;
    indexAlias?: string;
}
export declare function createMany(id: string, name: string, entity: string, items: string, body: unknown, options?: CreateManyOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export interface UpdateEachOptions {
    itemAlias?: string;
    indexAlias?: string;
    expect?: unknown;
}
export declare function updateEach(id: string, name: string, entity: string, items: string, idPath: string, body: unknown, options?: UpdateEachOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const readParameters: (...names: string[]) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const decision: (id: string, name: string, branches: unknown[]) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const when: (edge: string, cond: unknown) => {
    edgeIds: string[];
    when: unknown;
};
export declare const otherwise: (edge: string) => {
    edgeIds: string[];
    default: boolean;
};
export declare function fork(id: string, name: string, armEdges: string[]): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const join: (id: string, name: string) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export type SigningDocument = {
    id: string;
    source: "renderDocumentTemplate";
    documentTemplateId: string;
    fieldMapping: Record<string, unknown>;
    filenameTemplate?: string;
} | {
    id: string;
    source: "upstreamFile";
    attachment: {
        nodeId: string;
        documentId: string;
    };
} | {
    id: string;
    source: "reviewDocument";
    reviewDocumentId: string;
};
export declare const doc: {
    template: (id: string, templateRef: string, options?: {
        fieldMapping?: Record<string, unknown>;
        filename?: string;
    }) => SigningDocument;
    upstream: (id: string, nodeId: string, documentId: string) => SigningDocument;
    review: (id: string, reviewDocumentId: string) => SigningDocument;
};
interface UserSigner {
    kind: "user";
    id: string;
}
interface DynamicSigner {
    kind: "dynamic";
    source: {
        type: "initiator";
    } | {
        type: "fieldUser";
        path: string;
    } | {
        type: "taskActor";
        nodeId: string;
    } | {
        type: "previousTaskActor";
    };
    relation: {
        type: "direct";
    } | {
        type: "manager";
        levels: number;
    };
    manager(levels: number): DynamicSigner;
}
export type Signer = UserSigner | DynamicSigner;
export declare const signer: {
    initiator: () => DynamicSigner;
    field: (path: string) => DynamicSigner;
    stepActor: (nodeId: string) => DynamicSigner;
    previousActor: () => DynamicSigner;
    user: (paramKey: string) => UserSigner;
};
export type SignatureDecline = "fail" | {
    edge: string;
};
export type SigningDecline = SignatureDecline | {
    action: string;
};
export interface SignatureOptions {
    documents: SigningDocument[];
    signers: {
        role: string;
        who: Signer;
        order?: number;
    }[];
    method?: "server_email" | "client_cert";
    routing?: "parallel" | "sequential";
    onDecline?: SignatureDecline;
    certVisible?: boolean;
    task?: {
        name?: string;
        description?: string;
    };
}
export interface SigningOptions {
    documents?: SigningDocument[];
    method?: "server_email" | "client_cert";
    certVisible?: boolean;
    signedAction?: string;
    onDecline?: SigningDecline;
}
export declare function signature(id: string, name: string, options: SignatureOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function signing(options?: SigningOptions): {
    documents: SigningDocument[];
    signingMethod: "client_cert" | "server_email";
    certVisible?: boolean | undefined;
    signedActionId?: string | undefined;
    onDecline?: object | undefined;
};
export declare const signedFiles: (stepId: string) => {
    kind: string;
    value: string;
};
export declare const signingStatus: (stepId: string) => {
    kind: string;
    value: string;
};
export declare const setvar: (id: string, name: string, assignments: [string, object][]) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function call(id: string, name: string, workflow: string, subjectSource?: string | null, inputs?: [string, object][], settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export interface CodeOptions {
    timeoutSecs?: number;
}
export declare function code(id: string, name: string, file: string, inputs: [string, object][], outputSchema: unknown, options?: CodeOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
type Binding = {
    kind?: unknown;
    value?: unknown;
    valueJson?: unknown;
};
export type WebhookAuth = {
    kind: "bearer";
    secret: string;
} | {
    kind: "api_key_header";
    secret: string;
    header: string;
} | {
    kind: "basic";
    secret: string;
    username: string;
};
export interface WebhookOptions {
    url: string;
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
    body?: string | Record<string, Binding>;
    auth?: WebhookAuth;
    retries?: number;
}
export declare function webhook(id: string, name: string, options: WebhookOptions, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export interface ExtractTextOptions {
    mode?: "single" | "multi";
    format?: "markdown" | "text";
    onOversize?: "fail" | "truncate";
}
export declare function extractText(id: string, name: string, source: string, options?: ExtractTextOptions, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const AUTO_NUMBER_FLOOR_PLATFORM = "2027.10";
export interface AutoNumberOptions {
    scopeKey: string;
    codeTemplate: string;
    floor?: number | string;
}
export declare function autoNumber(id: string, name: string, options: AutoNumberOptions, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function holdsAutoNumberFloor(graph: unknown): boolean;
export interface IntegrationOptions {
    connection: string;
    operation: "get" | "search" | "upsert";
    objectType: string;
    identityField?: string;
    mappings?: ([string, object] | [string, object, string])[];
    delivery?: "queued" | "inline";
    captureTo?: string;
    associations?: {
        toObjectType: string;
        idSource: string;
    }[];
    safeFieldPaths?: string[];
}
export declare function integration(id: string, name: string, options: IntegrationOptions, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
interface RelationshipWriteOptions {
    attributes?: Record<string, object>;
    expectedUpdatedAt?: string | object;
    idempotencyKey?: string | object;
    captureTo?: string;
}
export type RelationshipEndKey = string | object | Record<string, string | object>;
export type RelationshipOptions = RelationshipWriteOptions & ({
    start: string | object;
    end: string | object;
    endKey?: undefined;
    link?: undefined;
} | {
    start: string | object;
    endKey: RelationshipEndKey;
    end?: undefined;
    link?: undefined;
} | {
    link: string | object;
    start?: undefined;
    end?: undefined;
    endKey?: undefined;
});
export interface RelationshipFilter {
    field: string;
    op: string;
    value?: unknown;
}
export interface RelationshipFindOptions {
    start?: string | object;
    end?: string | object;
    endKey?: RelationshipEndKey;
    link?: string | object;
    where?: RelationshipFilter[];
    ended?: "exclude" | "include" | "only";
    sort?: string;
    dir?: "asc" | "desc";
    limit?: number;
    captureTo?: string;
}
export declare function relationship(id: string, name: string, key: string, operation: "find", options: RelationshipFindOptions, settings?: Record<string, unknown>): ReturnType<typeof node>;
export declare function relationship(id: string, name: string, key: string, operation: "create" | "update" | "retire", options: RelationshipOptions, settings?: Record<string, unknown>): ReturnType<typeof node>;
export type NotifySource = {
    type: "field";
    path: string;
} | {
    type: "user";
    user_id: string;
} | {
    type: "group";
    group_id: string;
} | {
    type: "initiator";
};
export declare const NOTIFICATIONS_PLATFORM = "2026.11";
export declare const recipient: {
    field: (path: string) => NotifySource;
    user: (paramKey: string) => NotifySource;
    group: (paramKey: string) => NotifySource;
    initiator: () => NotifySource;
};
export declare const notify: (id: string, name: string, notification: string, recipients: NotifySource[], options?: {
    except?: NotifySource[];
}) => {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare const MESSAGE_PLATFORM = "2027.08";
export type MessageAttachment = {
    nodeId: string;
    documentId: string;
    format?: "docx" | "pdf";
} | {
    fromExpr: string;
};
export interface MessageOptions {
    connection: string;
    channelThread?: string;
    conversation?: string;
    draft?: string;
    answers?: string;
    to?: string;
    text?: string;
    choices?: MessageChoice[];
    attachments?: MessageAttachment[];
    typing?: boolean;
    author?: MessageAuthor;
    authorDisplay?: string;
    cc?: string;
    subject?: string;
    replyTo?: string;
    channel?: MessageChannel;
}
export declare const EMAIL_CHANNEL_PLATFORM = "2028.02";
export type MessageChannel = "email" | "sms" | "whatsapp" | "messenger" | "slack" | "teams" | "voice" | "webhook";
export declare function isOneMailbox(value: string): boolean;
export type MessageAuthor = "agent" | "person" | "system";
export declare function message(id: string, name: string, options: MessageOptions, settings?: Record<string, unknown>): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function holdsEmailMessageMembers(graph: unknown): boolean;
export declare function holdsMessage(graph: unknown): boolean;
export declare function holdsConversationReply(graph: unknown): boolean;
export declare const CHANNEL_THREAD_PLATFORM = "2028.02";
export declare function holdsChannelThreadNames(workflow: WorkflowSource): boolean;
export declare const TOOL_SETTINGS_PLATFORM = "2027.08";
export declare function holdsToolSettings(graph: unknown): boolean;
export type ToolSetting = {
    label?: string;
    requires?: "verified_sender" | "private_sender" | "none";
};
export declare const PRIVATE_SENDER_PLATFORM = "2028.03";
export declare function holdsPrivateSender(graph: unknown): boolean;
export declare function readsSenderPlace(workflow: WorkflowSource): boolean;
export type AgentFile = {
    message: true;
} | MessageAttachment;
export declare const AGENT_FILES_PLATFORM = "2028.03";
export declare function holdsAgentFiles(graph: unknown): boolean;
export declare const KNOWLEDGE_RECALL_PLATFORM = "2027.08";
export declare function holdsKnowledgeRecall(graph: unknown): boolean;
export declare const EXPECT_EACH_PLATFORM = "2027.10";
export declare function holdsExpectEach(graph: unknown): boolean;
export declare const edges: (...triples: [string, string, string][]) => {
    id: string;
    from: string;
    to: string;
}[];
export declare function upsert(id: string, name: string, entity: string, matchKey: string, body: unknown, options?: RecordWriteOptions): {
    id: string;
    name: string;
    node_type: string;
    parameters: Record<string, any>;
    settings: Record<string, unknown>;
};
export declare function graph(name: string, nodes: {
    id: string;
    node_type: string;
}[], edgeList: unknown[], transaction?: unknown): Record<string, unknown>;
export declare const workflow: (key: string, name: string, description: string, runAs: unknown, startAccess: unknown, g: unknown, inputSchema?: unknown) => WorkflowSource;
export declare function checkCondition(where: string, cond: any): void;
export declare const DECLINE_ROUTE_PLATFORM = "2026.11";
interface Around {
    ids: string[];
    upstream: Set<string>;
    loop: string;
}
export declare function checkGraph(where: string, g: any, inBody?: boolean, outer?: Around, pointer?: string, rootWhere?: string): void;
export declare function checkChannelThreadEntities(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void;
export declare function eachNode(value: any, visit: (node: any, pointer: string) => void, pointer: string): void;
export declare function holdsDeclineRoute(nodes: unknown): boolean;
export declare const TASK_PAGES_PLATFORM = "2027.02";
export declare const holdsTaskPage: (graph: unknown) => boolean;
export declare function checkTaskPages(nodes: unknown, hasUi: boolean, where: string): void;
export declare function checkUnitWrites(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void;
export declare function checkSearchFields(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void;
export declare function checkIdFilters(where: string, nodes: unknown): void;
export declare const holdsNotify: (nodes: unknown) => boolean;
export declare function checkNotify(where: string, nodes: unknown, declared: ReadonlySet<string>): void;
export declare const MESSAGE_RECEIVED = "message.received";
export declare function messageStarted(triggers: Record<string, {
    workflow: string;
    kind: string;
    config?: any;
}>): Set<string>;
export declare function checkToolSettings(where: string, nodes: unknown, packageId?: string): void;
export declare function checkStream(where: string, nodes: unknown): void;
export declare function checkCallTargets(where: string, nodes: unknown, triggered: ReadonlyMap<string, string>): void;
export declare const WORKFLOW_TOOL_ORDER_PLATFORM = "2027.09";
export declare function checkWorkflowTools(workflows: [key: string, body: Record<string, unknown>][]): boolean;
export declare function signingMethodsIn(nodes: unknown): Set<string>;
export declare function workflowObject(w: WorkflowSource, configDir: string, exposed?: Record<string, string[]>, entities?: readonly string[], connections?: Connections): Record<string, unknown>;
export declare function startGrants(w: WorkflowSource): Grant[];
export declare function triggerObject(name: string, trigger: TriggerSource, workflowKeys: ReadonlySet<string>, connections?: Connections): Record<string, unknown>;
export declare function readsChannelThreadId(trigger: TriggerSource): boolean;
export declare const CHAT_CAPTURE_PLATFORM = "2028.03";
export declare function holdsChatCapture(workflow: WorkflowSource): boolean;
export declare function readsChatCapture(trigger: TriggerSource): boolean;
export declare function readsEmailChannel(trigger: TriggerSource, connections: Connections): boolean;
export declare const THREAD_CLOSED_PLATFORM = "2028.02";
export declare function triggersOnThreadClosed(trigger: TriggerSource): boolean;
export declare function actionObject(name: string, entry: ActionSource, workflowKeys: ReadonlySet<string>, entities: readonly string[], relationships?: readonly string[]): ObjectEntry;
//# sourceMappingURL=workflow.d.ts.map