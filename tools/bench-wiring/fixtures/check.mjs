// Frozen test inputs for pre-library storage and hardware regression checks.
// This module is excluded from the runtime image.
import Ajv from "ajv";
import { schema as current, checked as checkCurrent } from "../schema.mjs";
import { validate, kinds } from "../src/model.ts";
export { devices } from "../schema.mjs";
export const schema = structuredClone(current);
const { properties, definitions } = schema;
properties.version.const = 1;
properties.kind = { enum: kinds };
for (const key of ["derivedFrom", "createdAt", "updatedAt"])
  properties[key] = { type: "string", minLength: 1 };
delete properties.scope;
schema.required = schema.required.filter((k) => k !== "kind");
schema.if.properties.kind.const = "current-state";
delete schema.then.required;
delete schema.else;
for (const def of [definitions.step, definitions.action]) {
  delete def.properties.id;
  def.required = def.required.filter((k) => k !== "id");
  def.properties.completed = { type: "boolean" };
}
definitions.wire.required.splice(definitions.wire.required.indexOf("evidence"), 1);
const matches = new Ajv({ strictTypes: false, ownProperties: true }).compile(schema);
export function checked(data) {
  if (data?.version === 2) return checkCurrent(data);
  if (!matches(data)) {
    const issue = matches.errors[0];
    throw Object.assign(Error((issue.instancePath || "/") + " " + issue.message), { status: 422, issue });
  }
  try {
    return validate(data);
  } catch (e) {
    throw Object.assign(e, { status: 422 });
  }
}
